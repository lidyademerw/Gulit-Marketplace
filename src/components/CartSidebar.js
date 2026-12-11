let cart = [];
let itemData = { name: "Order", price: 0 };

export function CartSidebar() {
  return `
    <!-- SHOPPING CART SIDEBAR -->
    <div
      id="cart-sidebar"
      style="
        position: fixed;
        top: 0;
        right: -400px;
        width: 350px;
        height: 100%;
        background: white;
        z-index: 99999;
        transition: 0.4s;
        display: flex;
        flex-direction: column;
        box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
      "
    >
      <div
        style="
          padding: 20px;
          border-bottom: 1px solid #eee;
          display: flex;
          justify-content: space-between;
          align-items: center;
        "
      >
        <h2 style="margin: 0">Your Cart</h2>
        <button
          onclick="toggleCart()"
          style="
            background: none;
            border: none;
            font-size: 30px;
            cursor: pointer;
          "
        >
          &times;
        </button>
      </div>
      <div
        id="cart-items-list"
        style="flex: 1; overflow-y: auto; padding: 20px"
      ></div>
      <div
        style="padding: 20px; border-top: 1px solid #eee; background: #f9f9f9"
      >
        <div
          style="
            display: flex;
            justify-content: space-between;
            font-weight: bold;
            font-size: 18px;
            margin-bottom: 15px;
          "
        >
          <span>Total:</span>
          <span id="cart-total-price">0 Birr</span>
        </div>
        <button
          onclick="checkoutNow()"
          style="
            width: 100%;
            padding: 15px;
            background: #f2994a;
            color: white;
            border: none;
            border-radius: 10px;
            font-weight: bold;
            cursor: pointer;
          "
        >
          Buy Now
        </button>
      </div>
    </div>
    <div
      id="cart-overlay"
      onclick="toggleCart()"
      style="
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        z-index: 99998;
      "
    ></div>
  `;
}

export function toggleCart() {
  const sidebar = document.getElementById("cart-sidebar");
  const overlay = document.getElementById("cart-overlay");
  if (!sidebar || !overlay) return;
  const isOpen = sidebar.style.right === "0px";
  sidebar.style.right = isOpen ? "-400px" : "0px";
  overlay.style.display = isOpen ? "none" : "block";
}

export function updateCartUI() {
  const list = document.getElementById("cart-items-list");
  const totalDisplay = document.getElementById("cart-total-price");
  if (!list || !totalDisplay) return;

  list.innerHTML = "";
  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    list.innerHTML += `
      <div style="display:flex; gap:15px; margin-bottom:15px; align-items:center; border-bottom:1px solid #eee; padding-bottom:10px;">
        <img src="${item.img}" style="width:60px; height:60px; border-radius:8px; object-fit:cover;">
        <div style="flex:1;">
          <h4 style="margin:0; font-size:14px;">${item.name}</h4>
          <p style="margin:5px 0; color:#2d8a3d; font-weight:bold;">${item.price} ETB</p>
          <button onclick="removeItem(${index})" style="color:red; background:none; border:none; cursor:pointer; font-size:12px;">Remove</button>
        </div>
      </div>`;
  });
  totalDisplay.innerText = total + " Birr";
  itemData.price = total;
}

export function addToCart(btn) {
  const name = btn.getAttribute("data-name");
  const rawPrice = btn.getAttribute("data-price") || "0";
  const price = parseInt(rawPrice.replace(/,/g, ""), 10);
  const img = btn.closest(".product-card")?.querySelector("img")?.src || "";
  cart.push({ name, price, img });
  updateCartUI();
  toggleCart();
}

export function removeItem(index) {
  cart.splice(index, 1);
  updateCartUI();
}

export function checkoutNow() {
  if (cart.length === 0) return alert("Your cart is empty!");
  toggleCart();
  const wrapper = document.getElementById("chapa-master-wrapper");
  if (!wrapper) return;
  wrapper.style.display = "flex";
  document.body.style.overflow = "hidden";
  try {
    const chapa = new window.ChapaCheckout({
      publicKey: "pk_test_CHAPUBK_TEST-gwpvAaGZ3r8JvsO5kb9rDAocxYNOOI9G",
      amount: itemData.price.toString(),
      currency: "ETB",
      txRef: "gulit-" + Date.now(),
      email: "customer@gmail.com",
      firstName: "Gulit",
      container: "chapa-inline-form",
      onSuccessfulPayment: () => {
        alert("Payment Success!");
        location.reload();
      },
      onClose: () => {
        wrapper.style.display = "none";
        document.body.style.overflow = "auto";
      },
    });
    chapa.initialize();
  } catch (e) {
    console.error(e);
  }
}

export function initCart() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".cart-btn");
    if (btn) {
      addToCart(btn);
    }
  });

  window.toggleCart = toggleCart;
  window.removeItem = removeItem;
  window.checkoutNow = checkoutNow;
}
