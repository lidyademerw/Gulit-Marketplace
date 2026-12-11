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
  `;
}

export function closeZoom() {
  const overlay = document.getElementById("image-zoom-overlay");
  if (overlay) {
    overlay.style.display = "none";
  }
  document.body.style.overflow = "auto";
}

export function initModals() {
  document.querySelectorAll(".product-card > img").forEach((img) => {
    img.addEventListener("click", function () {
      const card = this.closest(".product-card");
      if (!card) return;
      document.getElementById("zoomed-image").src = this.src;
      document.getElementById("zoom-product-name").innerText =
        card.querySelector(".product-label")?.textContent || "";
      document.getElementById("zoom-product-price").innerText =
        card.querySelector(".price-text")?.textContent || "";
      document.getElementById("image-zoom-overlay").style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  });

  const overlay = document.getElementById("image-zoom-overlay");
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeZoom();
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (
      e.target &&
      (e.target.id === "ultimate-close-btn" ||
        e.target.parentElement?.id === "ultimate-close-btn")
    ) {
      const wrapper = document.getElementById("chapa-master-wrapper");
      if (wrapper) wrapper.style.display = "none";
      document.body.style.overflow = "auto";
      window.location.reload();
    }
  });

  window.closeZoom = closeZoom;
}
