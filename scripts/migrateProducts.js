/**
 * Temporary utility script to migrate products from src/data/products.js
 * into the Supabase `products` table.
 *
 * Usage:
 *   1. Run supabase/schema.sql in your Supabase SQL Editor.
 *   2. Fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
 *      (optionally set SUPABASE_SERVICE_ROLE_KEY if RLS restricts anon inserts).
 *   3. Run: node scripts/migrateProducts.js
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { PRODUCT_SECTIONS } from "../src/data/products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(rootDir, ".env"));

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (
  !supabaseUrl ||
  !supabaseKey ||
  supabaseUrl.includes("your-project-id") ||
  supabaseKey === "your-supabase-anon-key"
) {
  console.error(
    "Missing valid Supabase credentials. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const SECTION_CATEGORY_MAP = {
  "kemis-page": { category: "kemis", label: "Habesha Dresses" },
  "mesob-page": { category: "mesob", label: "ሙሶብ (Mesob)" },
  "shkla-page": { category: "shkla", label: "ሸክላ (Shkla)" },
  "jewelry-page": { category: "jewelry", label: "Habesha Jewelry" },
  "spices-page": { category: "spices", label: "ቅመማቅመም (Spices)" },
};

function buildMigrationRows() {
  const rows = [];

  for (const section of PRODUCT_SECTIONS) {
    const meta = SECTION_CATEGORY_MAP[section.id] || {
      category: section.id.replace(/-page$/, ""),
      label: section.title || section.id,
    };

    for (const product of section.products) {
      const numericPrice = Number(
        String(product.dataPrice ?? "0").replace(/,/g, "")
      );

      rows.push({
        name: product.label || product.dataName,
        price: Number.isFinite(numericPrice) ? numericPrice : 0,
        category: meta.category,
        image_url: product.img,
        description: `${product.label} — ${meta.label}`,
      });
    }
  }

  return rows;
}

async function migrate() {
  const rows = buildMigrationRows();
  console.log(`Prepared ${rows.length} products for migration...`);

  const batchSize = 25;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const { data, error } = await supabase
      .from("products")
      .insert(batch)
      .select("id");

    if (error) {
      console.error(
        `Migration failed at batch ${Math.floor(i / batchSize) + 1}:`,
        error.message
      );
      process.exitCode = 1;
      return;
    }

    inserted += data?.length || batch.length;
    console.log(`Inserted ${inserted}/${rows.length} products...`);
  }

  console.log("Product migration completed successfully!");
}

migrate();
