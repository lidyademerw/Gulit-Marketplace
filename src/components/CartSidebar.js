import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import {
  chapaPublicKey,
  chapaWebhookUrl,
  isChapaConfigured,
} from "../lib/chapaConfig.js";
import { getCurrentSession, setCurrentSession } from "../lib/authState.js";
import { showPage } from "../utils/navigation.js";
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
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    list.innerHTML += `
      <div style="display:flex; gap:15px; margin-bottom:15px; align-items:center; border-bottom:1px solid #eee; padding-bottom:10px;">
        <img src="${item.img}" style="width:60px; height:60px; border-radius:8px; object-fit:cover;">
        <div style="flex:1;">
          <h4 style="margin:0; font-size:14px;">${item.name}</h4>
          <p style="margin:4px 0; color:#555; font-size:12px;">Qty: ${item.quantity}</p>
          <p style="margin:4px 0; color:#2d8a3d; font-weight:bold;">${lineTotal} ETB</p>
          <button onclick="removeItem(${index})" style="color:red; background:none; border:none; cursor:pointer; font-size:12px;">Remove</button>
        </div>
      </div>`;
  });
  totalDisplay.innerText = total + " Birr";
  itemData.price = total;

  const navCountEl = document.getElementById("nav-cart-count");
  if (navCountEl) {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    navCountEl.innerText = String(totalCount);
    navCountEl.style.display = totalCount > 0 ? "inline-flex" : "none";
  }
}

export function addToCart(btn) {
  const productId =
    btn.getAttribute("data-id") ||
    btn.closest(".product-card")?.getAttribute("data-id") ||
    null;
  const name = btn.getAttribute("data-name") || "Product";
  const rawPrice = btn.getAttribute("data-price") || "0";
  const price = Number(rawPrice.replace(/,/g, "")) || 0;
  const imgEl = btn
    .closest(".product-card, .seller-sale-card")
    ?.querySelector("img");
  const img = imgEl?.getAttribute("src") || imgEl?.src || "";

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
  toggleCart();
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
    const { error } = await supabase
      .from("orders")
      .update({ status: "Paid" })
      .eq("id", orderId)
      .eq("tx_ref", txRef);

    if (error) {
      console.error("Failed to update order status to paid:", error.message);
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

  const payload = {
    public_key: (
      import.meta.env.VITE_CHAPA_PUBLIC_KEY ||
      chapaPublicKey ||
      ""
    ).trim(),
    tx_ref: createdOrder.tx_ref,
    amount: plainAmount,
    currency: "ETB",
    email: "test@gmail.com",
    first_name: "Test",
    last_name: "User",
    ...(chapaWebhookUrl ? { callback_url: chapaWebhookUrl } : {}),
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
    if (!paymentCompleted && supabase && createdOrder?.id) {
      await supabase
        .from("orders")
        .update({ status: "failed" })
        .eq("id", createdOrder.id)
        .eq("tx_ref", createdOrder.tx_ref);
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
        ...(chapaWebhookUrl
          ? { callback_url: chapaWebhookUrl, callbackUrl: chapaWebhookUrl }
          : {}),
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
