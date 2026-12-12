import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import { getCurrentSession } from "../lib/authState.js";
import { toggleSavedItem } from "../utils/orderService.js";

export const CATALOG_SECTIONS = [
  {
    id: "kemis-page",
    category: "kemis",
    hash: "kemis",
    title: "ጥበብ ቀሚስ (Habesha Dresses)",
    gridId: null,
  },
  {
    id: "mesob-page",
    category: "mesob",
    hash: "mesob",
    title: "ሙሶብ (Mesob)",
    gridId: "mesob-grid",
  },
  {
    id: "shkla-page",
    category: "shkla",
    hash: "shkla",
    title: "ሸክላ (Shkla)",
    gridId: "shkla-grid",
  },
  {
    id: "jewelry-page",
    category: "jewelry",
    hash: "jewelry",
    title: "Habesha Jewelry",
    gridId: "jewelry-grid",
  },
  {
    id: "spices-page",
    category: "spices",
    hash: "spices",
    title: "ቅመማቅመም (Spices)",
    gridId: "spices-grid",
  },
];

export function getSectionByPageId(pageId) {
  return CATALOG_SECTIONS.find((s) => s.id === pageId) || null;
}

export function getSectionByHash(hash) {
  const cleanHash = String(hash || "")
    .replace(/^#/, "")
    .toLowerCase()
    .trim();
  return CATALOG_SECTIONS.find((s) => s.hash === cleanHash) || null;
}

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

export function normalizeImageUrl(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!url) return "/images/homepage1.jpg";

  const localhostMatch = url.match(
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/+(?:images?|image)\/+(.+)$/i
  );
  if (localhostMatch) {
    return `/images/${localhostMatch[1]}`;
  }

  if (
    /^https?:\/\//i.test(url) ||
    /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(url)
  ) {
    return url;
  }

  if (/^(?:javascript|vbscript|data):/i.test(url)) {
    return "/images/homepage1.jpg";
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
  const priceValue = escapeHtml(formatPrice(product.price));
  const altText = escapeHtml(product.description || product.name);

  return `
    <div class="product-card" data-id="${escapeHtml(product.id)}">
      <img src="${imageUrl}" alt="${altText}" />
      <button
        type="button"
        class="save-item-btn"
        data-save-product-id="${escapeHtml(product.id)}"
        aria-label="Save item"
        title="Save to My Activity"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
      <span class="floating-price-tag">${priceValue} ETB</span>
      <div class="price-box">
        <p class="product-label">${name}</p>
      </div>
      <button
        class="cart-btn"
        data-id="${escapeHtml(product.id)}"
        data-name="${name}"
        data-price="${priceValue}"
      >
        <svg class="btn-cart-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 7h12l1 13H5L6 7z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
        Add to Cart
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
  const searchSectionHtml = `
    <section id="search-results-page" class="page-section" style="display: none">
      <div class="section-container">
        <div class="section-separator search-results-header">
          <h2 id="search-results-title" class="section-title">Search Results</h2>
          <button type="button" id="clear-search-header-btn" class="clear-search-btn">
            Clear Search
          </button>
        </div>
        <div class="product-grid" id="search-results-grid"></div>
      </div>
    </section>
  `;

  const categorySectionsHtml = CATALOG_SECTIONS.map((section) => {
    const separatorHtml = section.title
      ? `
        <div class="section-separator">
          <h2 class="section-title">${section.title}</h2>
        </div>
      `
      : "";
    const gridIdAttr = section.gridId ? ` id="${section.gridId}"` : "";

    return `
      <section id="${section.id}" class="page-section">
        <div class="section-container">
          ${separatorHtml}
          <div class="product-grid"${gridIdAttr}>
            <p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">Loading products...</p>
          </div>
        </div>
      </section>
    `;
  }).join("");

  return searchSectionHtml + categorySectionsHtml;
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

export async function loadCategoryProducts(category) {
  const section = CATALOG_SECTIONS.find(
    (s) => s.category === String(category || "").toLowerCase().trim()
  );
  if (!section) return;

  const grid = getGridElement(section);
  if (!grid) return;

  if (!isSupabaseConfigured || !supabase) {
    grid.innerHTML =
      '<p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">Supabase is not configured yet.</p>';
    return;
  }

  grid.innerHTML =
    '<p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">Loading category...</p>';

  try {
    const { data, error } = await supabase
      .from("products")
      .select("id, name, price, category, image_url, description, created_at")
      .eq("category", section.category)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to filter category:", error.message);
      grid.innerHTML =
        '<p style="grid-column: 1 / -1; text-align: center; color: #ce3a3a; padding: 20px;">Unable to load category products.</p>';
      return;
    }

    if (!data || data.length === 0) {
      grid.innerHTML =
        '<p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">No products available in this category yet.</p>';
      return;
    }

    grid.innerHTML = data.map(renderProductCard).join("");
  } catch (err) {
    console.error("Unexpected category fetch error:", err);
    grid.innerHTML =
      '<p style="grid-column: 1 / -1; text-align: center; color: #ce3a3a; padding: 20px;">Unable to load category products.</p>';
  }
}

export function renderSearchResults(query, products, errorMessage) {
  const titleEl = document.getElementById("search-results-title");
  const gridEl = document.getElementById("search-results-grid");
  if (!gridEl) return;

  if (titleEl) {
    titleEl.innerText = query
      ? `Search Results for "${query}"`
      : "Search Results";
  }

  if (errorMessage) {
    gridEl.innerHTML = `
      <div class="search-empty-state">
        <p>${escapeHtml(errorMessage)}</p>
        <button type="button" id="clear-search-btn" class="clear-search-btn">Clear Search</button>
      </div>
    `;
    return;
  }

  if (!products || products.length === 0) {
    gridEl.innerHTML = `
      <div class="search-empty-state">
        <div class="search-empty-icon">🧺</div>
        <h3>No items found</h3>
        <p>No items found. Try searching for "Kemis" or "Spices"!</p>
        <button type="button" id="clear-search-btn" class="clear-search-btn">Clear Search</button>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = products.map(renderProductCard).join("");
}

export function initProductSaveActions() {
  document.addEventListener("click", async (e) => {
    const saveBtn = e.target.closest(".save-item-btn");
    if (!saveBtn) return;
    e.stopPropagation();

    const productId = saveBtn.getAttribute("data-save-product-id");
    const session = getCurrentSession();
    if (!session?.user) {
      alert("Please sign in to save items to your profile.");
      return;
    }

    const { saved, error } = await toggleSavedItem(session.user.id, productId);
    if (error) {
      console.warn("Could not toggle saved item:", error.message);
      return;
    }

    saveBtn.classList.toggle("saved", saved);
  });
}
