import { PRODUCT_SECTIONS } from "../data/products.js";

function renderProductCard(product) {
  return `
    <div class="product-card">
      <img src="${product.img}" alt="${product.alt}" />
      <div class="price-box">
        <p class="product-label">${product.label}</p>
        <p class="price-text">${product.priceText}</p>
      </div>
      <button
        class="cart-btn"
        data-name="${product.dataName}"
        data-price="${product.dataPrice}"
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

export function ProductCatalog() {
  return PRODUCT_SECTIONS.map((section) => {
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
          ${section.products.map(renderProductCard).join("")}
        </div>
      </section>
    `;
  }).join("");
}
