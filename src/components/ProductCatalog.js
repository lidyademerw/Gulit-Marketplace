import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";

const CATALOG_SECTIONS = [
  {
    id: "kemis-page",
    category: "kemis",
    title: null,
    gridId: null,
  },
  {
    id: "mesob-page",
    category: "mesob",
    title: "ሙሶብ (Mesob)",
    gridId: "mesob-grid",
  },
  {
    id: "shkla-page",
    category: "shkla",
    title: "ሸክላ (Shkla)",
    gridId: "shkla-grid",
  },
  {
    id: "jewelry-page",
    category: "jewelry",
    title: "Habesha Jewelry",
    gridId: "jewelry-grid",
  },
  {
    id: "spices-page",
    category: "spices",
    title: "ቅመማቅመም (Spices)",
    gridId: "spices-grid",
  },
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPrice(price) {
  const num = Number(price);
  if (!Number.isFinite(num)) return String(price ?? 0);
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function normalizeImageUrl(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!url) return "/images/homepage1.jpg";

  // Rewrite stale localhost/127.0.0.1 asset URLs to relative /images/... paths
  const localhostMatch = url.match(
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/+(?:images?|image)\/+(.+)$/i
  );
  if (localhostMatch) {
    return `/images/${localhostMatch[1]}`;
  }

  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) {
    return url;
  }

  if (url.startsWith("/images/")) {
    return url;
  }

  if (url.startsWith("images/")) {
    return `/${url}`;
  }

  if (url.startsWith("/image/") || url.startsWith("image/")) {
    return `/images/${url.replace(/^\/?image\/+/, "")}`;
  }

  return `/images/${url.replace(/^\/+/, "")}`;
}

function renderProductCard(product) {
  const name = escapeHtml(product.name);
  const imageUrl = escapeHtml(normalizeImageUrl(product.image_url));
  const priceValue = formatPrice(product.price);
  const altText = escapeHtml(product.description || product.name);

  return `
    <div class="product-card" data-id="${escapeHtml(product.id)}">
      <img src="${imageUrl}" alt="${altText}" />
      <div class="price-box">
        <p class="product-label">${name}</p>
        <p class="price-text">price ${priceValue}Birr</p>
      </div>
      <button
        class="cart-btn"
        data-id="${escapeHtml(product.id)}"
        data-name="${name}"
        data-price="${priceValue}"
      >
        <img
          src="https://img.icons8.com/ios/24/000000/shopping-cart.png"
          alt="cart"
        />
        Add to cart
      </button>
    </div>
  `;
}

function getGridElement(section) {
  if (section.gridId) {
    return document.getElementById(section.gridId);
  }
  return document.querySelector(`#${section.id} .product-grid`);
}

function renderStatusMessage(message) {
  for (const section of CATALOG_SECTIONS) {
    const grid = getGridElement(section);
    if (grid) {
      grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">${escapeHtml(message)}</p>`;
    }
  }
}

export function ProductCatalog() {
  return CATALOG_SECTIONS.map((section) => {
    const separatorHtml = section.title
      ? `
        <div class="section-separator">
          <h2>${section.title}</h2>
        </div>
      `
      : "";
    const gridIdAttr = section.gridId ? ` id="${section.gridId}"` : "";

    return `
      <section id="${section.id}" class="page-section">
        ${separatorHtml}
        <div class="product-grid"${gridIdAttr}>
          <p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">Loading products...</p>
        </div>
      </section>
    `;
  }).join("");
}

export async function loadProductCatalog() {
  if (!isSupabaseConfigured || !supabase) {
    renderStatusMessage(
      "Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
    );
    return;
  }

  try {
    const { data, error } = await supabase
      .from("products")
      .select("id, name, price, category, image_url, description, created_at")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to fetch products from Supabase:", error.message);
      renderStatusMessage("Unable to load products right now.");
      return;
    }

    const grouped = new Map(CATALOG_SECTIONS.map((s) => [s.category, []]));

    for (const item of data || []) {
      const key = String(item.category || "").toLowerCase().trim();
      if (grouped.has(key)) {
        grouped.get(key).push(item);
      }
    }

    for (const section of CATALOG_SECTIONS) {
      const grid = getGridElement(section);
      if (!grid) continue;

      const items = grouped.get(section.category) || [];
      if (items.length === 0) {
        grid.innerHTML =
          '<p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">No products available in this category yet.</p>';
      } else {
        grid.innerHTML = items.map(renderProductCard).join("");
      }
    }
  } catch (err) {
    console.error("Unexpected error loading products:", err);
    renderStatusMessage("Unable to load products right now.");
  }
}
