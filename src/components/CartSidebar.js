import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import { chapaPublicKey, isChapaConfigured } from "../lib/chapaConfig.js";
import { getCurrentSession, setCurrentSession } from "../lib/authState.js";
import { showPage } from "../utils/navigation.js";
import { loadProductCatalog, normalizeImageUrl } from "./ProductCatalog.js";
import {
  loadUserOrders,
  showAuthNotice,
  showAuthScreen,
  showOrderSuccessBanner,
} from "./ProfilePage.js";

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
          id="checkout-now-btn"
          class="checkout-btn-primary"
          onclick="checkoutNow()"
        >
          Checkout Now
        </button>
        <button
          type="button"
          id="simulate-payment-btn"
          class="checkout-btn-simulate"
          onclick="processSimulatedPayment()"
        >
          Simulate Payment (Dev Mode)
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

export function openCart() {
  const sidebar = document.getElementById("cart-sidebar");
  const overlay = document.getElementById("cart-overlay");
  if (!sidebar || !overlay) return;
  sidebar.style.right = "0px";
  overlay.style.display = "block";
}

export function showToast(message) {
  let toast = document.getElementById("gulit-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "gulit-toast";
    toast.className = "gulit-toast";
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.classList.add("show");

  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

export function toggleCart() {
  const sidebar = document.getElementById("cart-sidebar");
  const overlay = document.getElementById("cart-overlay");
  if (!sidebar || !overlay) return;
  const isOpen = sidebar.style.right === "0px";
  sidebar.style.right = isOpen ? "-400px" : "0px";
  overlay.style.display = isOpen ? "none" : "block";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function updateCartUI() {
  const list = document.getElementById("cart-items-list");
  const totalDisplay = document.getElementById("cart-total-price");
  if (!list || !totalDisplay) return;

  list.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    list.innerHTML =
      '<p style="text-align: center; color: #6b7280; padding: 32px 12px; font-size: 14px;">Your shopping bag is empty.</p>';
  } else {
    cart.forEach((item, index) => {
      const lineTotal = Number(item.price) * Number(item.quantity) || 0;
      total += lineTotal;
      const itemKey = escapeHtml(item.productId || String(index));
      const safeName = escapeHtml(item.name);
      const safeImg = escapeHtml(normalizeImageUrl(item.img));
      const safeQty = Math.max(1, Number(item.quantity) || 1);

      list.innerHTML += `
        <div class="cart-item-row">
          <img src="${safeImg}" alt="${safeName}" class="cart-item-thumb" />
          <div class="cart-item-body">
            <div class="cart-item-top">
              <h4 class="cart-item-title">${safeName}</h4>
              <button
                type="button"
                class="cart-remove-btn"
                onclick="removeItem(${index})"
                aria-label="Remove item"
                title="Remove item"
              >
                <i class="fas fa-trash-alt" aria-hidden="true"></i>
              </button>
            </div>
            <div class="cart-item-bottom">
              <span class="cart-item-price">${lineTotal} ETB</span>
              <div class="cart-qty-controls" aria-label="Quantity selector">
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-key="${itemKey}"
                  data-qty-change="-1"
                  aria-label="Decrease quantity"
                  ${item.quantity <= 1 ? "disabled" : ""}
                >
                  &minus;
                </button>
                <span class="qty-value">${safeQty}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-key="${itemKey}"
                  data-qty-change="1"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>`;
    });
  }

  totalDisplay.innerText = total + " Birr";
  itemData.price = total;

  const navCountEl = document.getElementById("nav-cart-count");
  if (navCountEl) {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    navCountEl.innerText = String(totalCount);
    navCountEl.style.display = totalCount > 0 ? "inline-flex" : "none";
  }
}

export async function addToCart(btnOrProductId) {
  let productId = null;
  let name = "Product";
  let price = 0;
  let img = "";

  if (typeof btnOrProductId === "string") {
    productId = btnOrProductId.trim();
    const domCard = document.querySelector(
      `.product-card[data-id="${CSS.escape(productId)}"]`
    );

    if (domCard) {
      const domBtn = domCard.querySelector(".cart-btn");
      const domImg = domCard.querySelector("img");
      name = domBtn?.getAttribute("data-name") || "Product";
      const rawPrice = domBtn?.getAttribute("data-price") || "0";
      price = Number(rawPrice.replace(/,/g, "")) || 0;
      img = domImg?.getAttribute("src") || domImg?.src || "";
    } else if (isSupabaseConfigured && supabase) {
      const { data: product, error } = await supabase
        .from("products")
        .select("id, name, price, image_url")
        .eq("id", productId)
        .maybeSingle();

      if (error || !product) {
        console.error("Could not load product for cart:", error?.message);
        return false;
      }

      name = product.name || "Product";
      price = Number(product.price) || 0;
      img = normalizeImageUrl(product.image_url);
    } else {
      return false;
    }
  } else if (btnOrProductId) {
    const btn = btnOrProductId;
    productId =
      btn.getAttribute("data-id") ||
      btn.closest(".product-card")?.getAttribute("data-id") ||
      null;
    name = btn.getAttribute("data-name") || "Product";
    const rawPrice = btn.getAttribute("data-price") || "0";
    price = Number(rawPrice.replace(/,/g, "")) || 0;
    const imgEl = btn
      .closest(".product-card, .seller-sale-card, .saved-item-card")
      ?.querySelector("img");
    img = imgEl?.getAttribute("src") || imgEl?.src || "";
  } else {
    return false;
  }

  const existing = cart.find(
    (item) =>
      (productId && item.productId === productId) ||
      (!productId && item.name === name && item.price === price)
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ productId, name, price, img, quantity: 1 });
  }

  updateCartUI();
  openCart();
  return true;
}

export function updateItemQuantity(productId, change) {
  const delta = Number(change) || 0;
  if (delta === 0) return;

  let targetItem = cart.find(
    (item) => item.productId && String(item.productId) === String(productId)
  );

  if (!targetItem && /^\d+$/.test(String(productId))) {
    targetItem = cart[Number(productId)];
  }

  if (!targetItem) return;

  targetItem.quantity = Math.max(1, targetItem.quantity + delta);
  updateCartUI();
}

export function removeItem(index) {
  cart.splice(index, 1);
  updateCartUI();
}

async function getAuthenticatedSession() {
  const cached = getCurrentSession();
  if (cached?.user) return cached;
  if (!supabase) return null;

  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) {
    setCurrentSession(data.session);
    return data.session;
  }
  return null;
}

/**
 * Verifies payment completion and updates the Supabase order status.
 * Note: Direct calls to Chapa's /v1/transaction/verify/:tx_ref require a secret key
 * and should be routed through a backend/Edge Function in production.
 */
async function handlePaymentVerification(orderId, txRef, userId) {
  if (supabase && orderId) {
    let activeUserId = userId;
    if (!activeUserId) {
      const { data: userData } = await supabase.auth.getUser();
      activeUserId = userData?.user?.id || null;
    }

    if (activeUserId) {
      const { error } = await supabase
        .from("orders")
        .update({ status: "Paid" })
        .eq("id", orderId)
        .eq("tx_ref", txRef)
        .eq("user_id", activeUserId);

      if (error) {
        console.error("Failed to update order status to paid:", error.message);
      }
    }
  }

  cart = [];
  updateCartUI();

  const wrapper = document.getElementById("chapa-master-wrapper");
  if (wrapper) wrapper.style.display = "none";
  document.body.style.overflow = "auto";

  await showPage("profile-page");
  showAuthScreen("auth-dashboard");
  showOrderSuccessBanner(txRef);
  await loadUserOrders(userId);

  const ordersSection = document.getElementById("my-orders-section");
  if (ordersSection) {
    setTimeout(() => {
      ordersSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }
}

export async function checkoutNow() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const session = await getAuthenticatedSession();
  if (!session?.user) {
    toggleCart();
    await showPage("profile-page");
    showAuthScreen("auth-login");
    showAuthNotice("Please login to complete your checkout");
    return;
  }

  if (!isSupabaseConfigured || !supabase) {
    alert("Supabase is not configured. Please check your .env file.");
    return;
  }

  if (!isChapaConfigured) {
    alert(
      "Chapa Public Key is missing. Set VITE_CHAPA_PUBLIC_KEY (e.g. CHAPA_TEST_PUB_...) in your .env file and restart Vite."
    );
    return;
  }

  if (
    typeof window.Chapa?.configure !== "function" &&
    typeof window.ChapaCheckout !== "function"
  ) {
    alert("Chapa checkout script failed to load. Please refresh and try again.");
    return;
  }

  const checkoutBtn = document.getElementById("checkout-now-btn");
  const originalText = checkoutBtn?.innerText || "Checkout Now";
  if (checkoutBtn) {
    checkoutBtn.disabled = true;
    checkoutBtn.innerText = "Preparing order...";
  }

  const txRef = "Gulit-" + Date.now();
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let createdOrder = null;

  try {
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert([
        {
          user_id: session.user.id,
          buyer_email: session.user.email || "",
          total_amount: totalAmount,
          status: "pending",
          tx_ref: txRef,
        },
      ])
      .select("id, tx_ref")
      .single();

    if (orderError || !orderData) {
      alert(`Could not create order: ${orderError?.message || "Unknown error"}`);
      return;
    }

    createdOrder = orderData;

    const orderItemsPayload = cart
      .filter((item) => Boolean(item.productId))
      .map((item) => ({
        order_id: orderData.id,
        product_id: item.productId,
        quantity: item.quantity,
        price_at_purchase: item.price,
      }));

    if (orderItemsPayload.length > 0) {
      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItemsPayload);

      if (itemsError) {
        alert(`Could not save order items: ${itemsError.message}`);
        return;
      }
    }
  } finally {
    if (checkoutBtn) {
      checkoutBtn.disabled = false;
      checkoutBtn.innerText = originalText;
    }
  }

  toggleCart();

  const wrapper = document.getElementById("chapa-master-wrapper");
  const chapaForm = document.getElementById("chapa-inline-form");
  if (!wrapper || !chapaForm) return;

  chapaForm.innerHTML = "";
  wrapper.style.display = "flex";
  document.body.style.overflow = "hidden";

  let paymentCompleted = false;

  const plainAmount = Math.round(Number(totalAmount));

  const firstName =
    String(session.user.user_metadata?.full_name || "Test")
      .trim()
      .split(/\s+/)[0] || "Test";
  const lastName =
    String(session.user.user_metadata?.full_name || "Test User")
      .trim()
      .split(/\s+/)
      .slice(1)
      .join(" ") || "User";

  const payload = {
    public_key: (chapaPublicKey || "").trim(),
    tx_ref: createdOrder.tx_ref,
    amount: plainAmount,
    currency: "ETB",
    email: "test@gmail.com",
    first_name: firstName,
    last_name: lastName,
  };

  const onSuccessHandler = async function (data) {
    console.log("Chapa Success:", data);
    paymentCompleted = true;
    await handlePaymentVerification(
      createdOrder.id,
      createdOrder.tx_ref,
      session.user.id
    );
  };

  const onErrorHandler = function (err) {
    console.error("Chapa Error Details:", err);
  };

  const onCloseHandler = async function () {
    console.log("Chapa Modal Closed");
    wrapper.style.display = "none";
    document.body.style.overflow = "auto";
    if (!paymentCompleted && supabase && createdOrder?.id && session?.user?.id) {
      await supabase
        .from("orders")
        .update({ status: "failed" })
        .eq("id", createdOrder.id)
        .eq("tx_ref", createdOrder.tx_ref)
        .eq("user_id", session.user.id);
      await loadUserOrders(session.user.id);
    }
  };

  console.log("Chapa Payload JSON:", JSON.stringify(payload));

  try {
    if (typeof window.Chapa?.configure === "function") {
      window.Chapa.configure({
        ...payload,
        callback: onSuccessHandler,
        errorCallback: onErrorHandler,
        onclose: onCloseHandler,
      });
    } else {
      const chapa = new window.ChapaCheckout({
        publicKey: payload.public_key,
        txRef: payload.tx_ref,
        amount: payload.amount,
        currency: payload.currency,
        email: payload.email,
        first_name: payload.first_name,
        last_name: payload.last_name,
        container: "chapa-inline-form",
        onSuccessfulPayment: onSuccessHandler,
        onSuccess: onSuccessHandler,
        onFailure: onErrorHandler,
        onError: onErrorHandler,
        onClose: onCloseHandler,
      });
      chapa.initialize();
    }
  } catch (e) {
    console.error("Chapa initialization failed:", e);
    wrapper.style.display = "none";
    document.body.style.overflow = "auto";
  }
}

export async function processSimulatedPayment() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const session = await getAuthenticatedSession();
  if (!session?.user) {
    toggleCart();
    await showPage("profile-page");
    showAuthScreen("auth-login");
    showAuthNotice("Please login to complete your checkout");
    return;
  }

  if (!isSupabaseConfigured || !supabase) {
    alert("Supabase is not configured. Please check your .env file.");
    return;
  }

  const simBtn = document.getElementById("simulate-payment-btn");
  const originalText = simBtn?.innerText || "Simulate Payment (Dev Mode)";
  if (simBtn) {
    simBtn.disabled = true;
    simBtn.innerText = "Simulating...";
  }

  const txRef = "SIM-SUCCESS-" + Date.now();
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  try {
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert([
        {
          user_id: session.user.id,
          buyer_email: session.user.email || "",
          total_amount: totalAmount,
          status: "Paid",
          tx_ref: txRef,
        },
      ])
      .select("id, tx_ref")
      .single();

    if (orderError || !orderData) {
      alert(
        `Could not create simulated order: ${orderError?.message || "Unknown error"}`
      );
      return;
    }

    const orderItemsPayload = cart
      .filter((item) => Boolean(item.productId))
      .map((item) => ({
        order_id: orderData.id,
        product_id: item.productId,
        quantity: item.quantity,
        price_at_purchase: item.price,
        status: "Confirmed",
      }));

    if (orderItemsPayload.length > 0) {
      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItemsPayload);

      if (itemsError) {
        alert(`Could not save order items: ${itemsError.message}`);
        return;
      }
    }

    for (const item of cart) {
      if (!item.productId) continue;
      const { error: stockError } = await supabase.rpc(
        "decrement_product_stock",
        {
          target_product_id: item.productId,
          qty: item.quantity,
        }
      );

      if (stockError) {
        console.warn(
          `Inventory update skipped for ${item.productId}:`,
          stockError.message
        );
      }
    }

    cart = [];
    updateCartUI();
    toggleCart();

    showToast("የክፍያ ሙከራ ተሳክቷል! (Simulated Payment Successful!)");

    await showPage("profile-page", { tab: "activity" });
    showAuthScreen("auth-dashboard");
    showOrderSuccessBanner(orderData.tx_ref);
    await Promise.all([
      loadUserOrders(session.user.id),
      loadProductCatalog(),
    ]);
  } finally {
    if (simBtn) {
      simBtn.disabled = false;
      simBtn.innerText = originalText;
    }
  }
}

export function initCart() {
  updateCartUI();

  document.addEventListener("click", (e) => {
    const qtyBtn = e.target.closest(".qty-btn");
    if (qtyBtn) {
      const key = qtyBtn.getAttribute("data-qty-key");
      const change = Number(qtyBtn.getAttribute("data-qty-change"));
      if (key !== null && change) {
        updateItemQuantity(key, change);
      }
      return;
    }

    const btn = e.target.closest(".cart-btn");
    if (btn) {
      addToCart(btn);
    }
  });

  window.toggleCart = toggleCart;
  window.removeItem = removeItem;
  window.updateItemQuantity = updateItemQuantity;
  window.checkoutNow = checkoutNow;
  window.processSimulatedPayment = processSimulatedPayment;
}
