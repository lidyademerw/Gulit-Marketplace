let confirmResolver = null;
let successResolver = null;
let editSaveHandler = null;

export function Modals() {
  return `
    <!-- Payment Method Overlay -->
    <div id="payment-overlay" class="modal-overlay" style="display: none">
      <div id="payment-modal" class="modal-content">
        <button id="close-modal" class="close-x">&times;</button>

        <h3>አማራጭ ይምረጡ (Choose Payment)</h3>
        <p>Select your preferred payment method to complete the purchase.</p>

        <div class="payment-list">
          <button class="pay-option" id="telebirr-btn">
            <span class="pay-icon">📱</span> Telebirr
          </button>

          <button class="pay-option" id="cbe-btn">
            <span class="pay-icon">🏦</span> CBE Birr
          </button>

          <button class="pay-option" id="paypal-btn">
            <span class="pay-icon">💳</span> PayPal
          </button>
        </div>
      </div>
    </div>

    <!-- Chapa Inline Payment Wrapper -->
    <div
      id="chapa-master-wrapper"
      style="
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        z-index: 9999999;
        justify-content: center;
        align-items: center;
      "
    >
      <button
        id="ultimate-close-btn"
        style="
          position: fixed;
          top: 20px;
          right: 20px;
          background: white;
          border: none;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          font-size: 30px;
          cursor: pointer;
          color: #333;
          z-index: 2147483647 !important;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
        "
      >
        &times;
      </button>

      <div
        style="
          background-color: white !important;
          width: 90%;
          max-width: 420px;
          height: auto;
          min-height: 450px;
          border-radius: 20px;
          position: relative;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        "
      >
        <div
          id="chapa-inline-form"
          style="
            width: 100%;
            height: 100%;
            min-height: 400px;
            padding: 20px;
            box-sizing: border-box;
          "
        ></div>
      </div>
    </div>

    <!-- PRODUCT ZOOM MODAL -->
    <div id="image-zoom-overlay" class="zoom-modal">
      <span class="close-zoom" onclick="closeZoom()">&times;</span>

      <div class="zoom-container">
        <img id="zoomed-image" src="" alt="Zoomed View" />

        <div class="zoom-details">
          <h2 id="zoom-product-name"></h2>
          <p id="zoom-product-price"></p>
        </div>
      </div>
    </div>

    <!-- REUSABLE LINEN & GOLD CONFIRMATION MODAL -->
    <div id="gulit-confirm-modal" class="gulit-modal-backdrop" style="display: none" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div class="gulit-modal-card">
        <button type="button" id="confirm-modal-close" class="gulit-modal-close" aria-label="Close">&times;</button>
        <div class="gulit-modal-eyebrow">GULIT CONFIRMATION</div>
        <h3 id="confirm-modal-title" class="gulit-modal-title">Confirm Action</h3>
        <p id="confirm-modal-message" class="gulit-modal-message">Are you sure?</p>
        <div class="gulit-modal-actions">
          <button type="button" id="confirm-modal-cancel" class="gulit-modal-btn-secondary">Cancel</button>
          <button type="button" id="confirm-modal-accept" class="gulit-modal-btn-danger">Confirm</button>
        </div>
      </div>
    </div>

    <!-- REUSABLE LINEN & GOLD SUCCESS MODAL -->
    <div id="gulit-success-modal" class="gulit-modal-backdrop" style="display: none" role="dialog" aria-modal="true" aria-labelledby="success-modal-title">
      <div class="gulit-modal-card gulit-success-modal-card">
        <button type="button" id="success-modal-close" class="gulit-modal-close" aria-label="Close">&times;</button>
        <div class="gulit-success-icon" aria-hidden="true">✓</div>
        <div id="success-modal-eyebrow" class="gulit-modal-eyebrow">GULIT MARKETPLACE</div>
        <h3 id="success-modal-title" class="gulit-modal-title">Success</h3>
        <p id="success-modal-message" class="gulit-modal-message"></p>
        <div class="gulit-modal-actions">
          <button type="button" id="success-modal-ok" class="gulit-modal-btn-gold">OK</button>
        </div>
      </div>
    </div>

    <!-- EDIT PRODUCT MODAL -->
    <div id="gulit-edit-product-modal" class="gulit-modal-backdrop" style="display: none" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div class="gulit-modal-card gulit-modal-card-wide">
        <button type="button" id="edit-modal-close" class="gulit-modal-close" aria-label="Close">&times;</button>
        <div class="gulit-modal-eyebrow">SHOP MANAGER</div>
        <h3 id="edit-modal-title" class="gulit-modal-title">Edit Product Listing</h3>
        <form id="edit-product-form" class="gulit-modal-form">
          <div class="input-group">
            <label for="edit-modal-name">Product Name</label>
            <input type="text" id="edit-modal-name" required placeholder="Enter product name" />
          </div>
          <div class="gulit-modal-row-two">
            <div class="input-group">
              <label for="edit-modal-price">Price (Birr)</label>
              <input type="number" id="edit-modal-price" min="0" step="any" required placeholder="0" />
            </div>
            <div class="input-group">
              <label for="edit-modal-category">Category</label>
              <select id="edit-modal-category" required>
                <option value="kemis">Habesha Dresses (Kemis)</option>
                <option value="mesob">ሙሶብ (Mesob)</option>
                <option value="shkla">ሸክላ (Shkla)</option>
                <option value="jewelry">Habesha Jewelry</option>
                <option value="spices">ቅመማቅመም (Spices)</option>
              </select>
            </div>
          </div>
          <div class="input-group">
            <label for="edit-modal-description">Description</label>
            <textarea id="edit-modal-description" rows="3" placeholder="Describe your craft"></textarea>
          </div>
          <p id="edit-modal-error" class="auth-error-text" style="display: none;"></p>
          <div class="gulit-modal-actions">
            <button type="button" id="edit-modal-cancel" class="gulit-modal-btn-secondary">Cancel</button>
            <button type="submit" id="edit-modal-save-btn" class="gulit-modal-btn-gold">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function closeZoom() {
  const overlay = document.getElementById("image-zoom-overlay");
  if (overlay) {
    overlay.style.display = "none";
  }
  document.body.style.overflow = "auto";
}

function resolveConfirmModal(result) {
  const modal = document.getElementById("gulit-confirm-modal");
  if (modal) modal.style.display = "none";
  document.body.style.overflow = "auto";
  if (confirmResolver) {
    const resolver = confirmResolver;
    confirmResolver = null;
    resolver(result);
  }
}

export function openConfirmModal({
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
} = {}) {
  const modal = document.getElementById("gulit-confirm-modal");
  const titleEl = document.getElementById("confirm-modal-title");
  const msgEl = document.getElementById("confirm-modal-message");
  const acceptBtn = document.getElementById("confirm-modal-accept");
  const cancelBtn = document.getElementById("confirm-modal-cancel");

  if (!modal) {
    return Promise.resolve(false);
  }

  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerText = message;
  if (acceptBtn) acceptBtn.innerText = confirmText;
  if (cancelBtn) cancelBtn.innerText = cancelText;

  modal.style.display = "flex";
  document.body.style.overflow = "hidden";

  return new Promise((resolve) => {
    confirmResolver = resolve;
  });
}

function resolveSuccessModal() {
  const modal = document.getElementById("gulit-success-modal");
  if (modal) modal.style.display = "none";
  document.body.style.overflow = "auto";
  if (successResolver) {
    const resolver = successResolver;
    successResolver = null;
    resolver(true);
  }
}

export function openSuccessModal({
  eyebrow = "GULIT MARKETPLACE",
  title = "Success",
  message = "",
  okText = "OK",
} = {}) {
  const modal = document.getElementById("gulit-success-modal");
  const eyebrowEl = document.getElementById("success-modal-eyebrow");
  const titleEl = document.getElementById("success-modal-title");
  const msgEl = document.getElementById("success-modal-message");
  const okBtn = document.getElementById("success-modal-ok");

  if (!modal) {
    return Promise.resolve(true);
  }

  if (eyebrowEl) eyebrowEl.innerText = eyebrow;
  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerText = message;
  if (okBtn) okBtn.innerText = okText;

  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
  if (okBtn) setTimeout(() => okBtn.focus(), 50);

  return new Promise((resolve) => {
    successResolver = resolve;
  });
}

export function closeEditProductModal() {
  const modal = document.getElementById("gulit-edit-product-modal");
  if (modal) modal.style.display = "none";
  document.body.style.overflow = "auto";
  editSaveHandler = null;
}

export function openEditProductModal(product, onSave) {
  const modal = document.getElementById("gulit-edit-product-modal");
  const nameInput = document.getElementById("edit-modal-name");
  const priceInput = document.getElementById("edit-modal-price");
  const categorySelect = document.getElementById("edit-modal-category");
  const descInput = document.getElementById("edit-modal-description");
  const errorEl = document.getElementById("edit-modal-error");

  if (!modal || !product) return;

  if (nameInput) nameInput.value = product.name || "";
  if (priceInput) priceInput.value = product.price ?? "";
  if (categorySelect) categorySelect.value = product.category || "kemis";
  if (descInput) descInput.value = product.description || "";
  if (errorEl) {
    errorEl.innerText = "";
    errorEl.style.display = "none";
  }

  editSaveHandler = onSave || null;
  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
}

export function initModals() {
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".product-card > img");
    if (img) {
      const card = img.closest(".product-card");
      if (!card) return;
      document.getElementById("zoomed-image").src = img.src;
      document.getElementById("zoom-product-name").innerText =
        card.querySelector(".product-label")?.textContent || "";
      document.getElementById("zoom-product-price").innerText =
        card.querySelector(".price-text, .floating-price-tag")?.textContent ||
        "";
      document.getElementById("image-zoom-overlay").style.display = "flex";
      document.body.style.overflow = "hidden";
      return;
    }

    if (
      e.target &&
      (e.target.id === "ultimate-close-btn" ||
        e.target.parentElement?.id === "ultimate-close-btn")
    ) {
      const wrapper = document.getElementById("chapa-master-wrapper");
      if (wrapper) wrapper.style.display = "none";
      document.body.style.overflow = "auto";
      window.location.reload();
      return;
    }

    if (
      e.target?.id === "confirm-modal-cancel" ||
      e.target?.id === "confirm-modal-close" ||
      e.target?.id === "gulit-confirm-modal"
    ) {
      resolveConfirmModal(false);
      return;
    }

    if (e.target?.id === "confirm-modal-accept") {
      resolveConfirmModal(true);
      return;
    }

    if (
      e.target?.id === "success-modal-ok" ||
      e.target?.id === "success-modal-close" ||
      e.target?.id === "gulit-success-modal"
    ) {
      resolveSuccessModal();
      return;
    }

    if (
      e.target?.id === "edit-modal-cancel" ||
      e.target?.id === "edit-modal-close" ||
      e.target?.id === "gulit-edit-product-modal"
    ) {
      closeEditProductModal();
    }
  });

  document.addEventListener("submit", async (e) => {
    if (e.target?.id !== "edit-product-form") return;
    e.preventDefault();

    const name = document.getElementById("edit-modal-name")?.value.trim() || "";
    const price = Number(document.getElementById("edit-modal-price")?.value);
    const category =
      document.getElementById("edit-modal-category")?.value.trim() || "";
    const description =
      document.getElementById("edit-modal-description")?.value.trim() || "";
    const errorEl = document.getElementById("edit-modal-error");
    const saveBtn = document.getElementById("edit-modal-save-btn");

    if (!name || !Number.isFinite(price) || price < 0 || !category) {
      if (errorEl) {
        errorEl.innerText = "Please enter a valid name, price, and category.";
        errorEl.style.display = "block";
      }
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerText = "Saving...";
    }

    try {
      if (editSaveHandler) {
        const ok = await editSaveHandler({ name, price, category, description });
        if (ok !== false) {
          closeEditProductModal();
        }
      } else {
        closeEditProductModal();
      }
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerText = "Save Changes";
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (confirmResolver) resolveConfirmModal(false);
      if (successResolver) resolveSuccessModal();
      const editModal = document.getElementById("gulit-edit-product-modal");
      if (editModal && editModal.style.display === "flex") {
        closeEditProductModal();
      }
    }
  });

  const overlay = document.getElementById("image-zoom-overlay");
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeZoom();
      }
    });
  }

  window.closeZoom = closeZoom;
}
