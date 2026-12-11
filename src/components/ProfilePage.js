import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import { getCurrentSession, setCurrentSession } from "../lib/authState.js";
import { getUserOrders } from "../utils/orderService.js";

export function ProfilePage() {
  return `
    <section id="profile-page" class="page-section" style="display: none">
      <div class="auth-container">
        <!-- SCREEN 1: WELCOME/INTRO -->
        <div id="auth-welcome" class="auth-card">
          <div class="auth-logo">🛒</div>
          <h2>Welcome to <span class="brand-name">GULIT</span>. let's Shop</h2>
          <div class="auth-hero-img">
            <img src="/images/homepage1.jpg" alt="Shopping" />
          </div>
          <div class="pagination-dots">
            <span class="dot active"></span><span class="dot"></span
            ><span class="dot"></span>
          </div>
          <button
            class="auth-btn-primary"
            onclick="showAuthScreen('auth-signup')"
          >
            Continue
          </button>
          <div class="auth-footer" style="margin-top: 15px">
            <p>
              Already have an account?
              <a href="#" onclick="showAuthScreen('auth-login'); return false;">Login</a>
            </p>
          </div>
        </div>

        <!-- SCREEN 2: SIGN UP -->
        <div id="auth-signup" class="auth-card" style="display: none">
          <div class="auth-header">
            <p
              id="signup-error"
              class="error-msg-inline"
              style="
                display: none;
                color: #ce3a3a;
                font-weight: bold;
                margin-bottom: 10px;
              "
            ></p>
            <h2>Sign Up</h2>
            <p>Hello there, sign up to continue.</p>
          </div>
          <div class="auth-form">
            <div class="auth-input-group">
              <label>Name</label>
              <input
                type="text"
                id="signup-name"
                placeholder="Enter your full name"
              />
            </div>
            <div class="auth-input-group">
              <label>Email</label>
              <input
                type="email"
                id="signup-email"
                placeholder="Enter your email"
              />
            </div>
            <div class="auth-input-group">
              <label>Password</label>
              <input
                type="password"
                id="signup-pass"
                placeholder="Enter your password (min 6 chars)"
              />
            </div>
            <div
              class="auth-input-group"
              style="
                display: flex;
                align-items: center;
                gap: 10px;
                margin-top: 10px;
                padding-left: 6px;
              "
            >
              <input
                type="checkbox"
                id="signup-is-seller"
                style="width: auto; accent-color: #2d8a3d; cursor: pointer"
              />
              <label
                for="signup-is-seller"
                style="
                  margin: 0;
                  font-size: 14px;
                  color: #333;
                  cursor: pointer;
                "
              >
                I am a Craftswoman/Seller
              </label>
            </div>
            <p id="signup-error-line" class="auth-error-text"></p>
            <button
              id="signup-submit-btn"
              class="auth-btn-primary"
              onclick="handleSignup()"
            >
              Continue
            </button>
          </div>
          <div class="auth-footer">
            <p>
              Already have an account?
              <a href="#" onclick="showAuthScreen('auth-login'); return false;">Login</a>
            </p>
            <p>OR Sign up with</p>
            <div class="social-icons">
              <button class="social-btn google-btn" type="button">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
                  class="social-img"
                />
              </button>
              <button class="social-btn facebook-btn" type="button">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/b/b9/2023_Facebook_icon.svg"
                  class="social-img"
                />
              </button>
              <button class="social-btn twitter-btn" type="button">
                <i class="fa-brands fa-x-twitter"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- SCREEN 3: LOGIN -->
        <div id="auth-login" class="auth-card" style="display: none">
          <div class="auth-header">
            <p
              id="auth-redirect-msg"
              style="
                display: none;
                background: #fff3cd;
                color: #856404;
                padding: 10px 14px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 600;
                margin-bottom: 12px;
              "
            ></p>
            <h2>Good Afternoon!</h2>
            <p>Welcome to Gulit Mart</p>
          </div>
          <div class="auth-form">
            <div class="auth-input-group">
              <label>Email</label>
              <input
                type="email"
                id="login-email"
                placeholder="Enter your email"
              />
            </div>
            <div class="auth-input-group">
              <label>Password</label>
              <input
                type="password"
                id="login-pass"
                placeholder="Enter your password"
              />
            </div>
            <p
              id="login-error"
              style="
                display: none;
                color: #ce3a3a;
                font-weight: bold;
                margin-bottom: 10px;
                text-align: left;
                font-size: 13px;
              "
            ></p>
            <button
              id="login-submit-btn"
              class="auth-btn-primary"
              onclick="handleLogin()"
            >
              Login
            </button>
          </div>
          <div class="auth-footer">
            <p>
              Don't have account?
              <a href="#" onclick="showAuthScreen('auth-signup'); return false;">Register?</a>
            </p>
          </div>
        </div>

        <!-- SCREEN 4: DASHBOARD (Shows when logged in) -->
        <div id="auth-dashboard" class="auth-card" style="display: none; max-width: 520px;">
          <div id="order-success-banner" class="order-success-banner" style="display: none;">
            <div class="success-checkmark">✓</div>
            <h3>Payment Successful!</h3>
            <p id="order-success-text">Thank you for supporting Ethiopian craftswomen.</p>
          </div>
          <div class="auth-logo">👤</div>
          <h2 id="user-display-name">Welcome back!</h2>
          <p id="user-display-email" style="color: #555; font-weight: 600; margin-bottom: 8px;"></p>
          <p id="user-role-badge" style="color: #2d8a3d; font-size: 13px; font-weight: 600;"></p>
          <div
            style="
              margin: 20px 0;
              text-align: left;
              background: #f9f9f9;
              padding: 15px;
              border-radius: 10px;
            "
          >
            <h4>Your Stats:</h4>
            <p>🛍️ Orders: <span id="user-orders-count">0</span></p>
            <p>📦 Posted Items: 0</p>
          </div>

          <div id="my-orders-section" class="my-orders-section">
            <h3 style="margin: 0 0 12px 0; text-align: left; font-size: 18px;">My Orders</h3>
            <div id="orders-container" class="my-orders-list">
              <p style="color: #777; font-size: 14px;">Loading your orders...</p>
            </div>
          </div>

          <p id="login-error-line" class="auth-error-text"></p>
          <button
            class="auth-btn-primary"
            onclick="handleLogout()"
            style="background: #ce3a3a"
          >
            Logout
          </button>
        </div>
      </div>
    </section>
  `;
}

export function showAuthScreen(screenId) {
  const screens = [
    "auth-welcome",
    "auth-signup",
    "auth-login",
    "auth-dashboard",
  ];
  screens.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = id === screenId ? "block" : "none";
  });
}

export function showAuthNotice(message) {
  const noticeEl = document.getElementById("auth-redirect-msg");
  if (!noticeEl) return;
  if (message) {
    noticeEl.innerText = message;
    noticeEl.style.display = "block";
  } else {
    noticeEl.innerText = "";
    noticeEl.style.display = "none";
  }
}

function setInlineError(elementId, message) {
  const el = document.getElementById(elementId);
  if (!el) return;
  if (message) {
    el.innerText = message;
    el.style.display = "block";
  } else {
    el.innerText = "";
    el.style.display = "none";
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function showOrderSuccessBanner(txRef) {
  const banner = document.getElementById("order-success-banner");
  const textEl = document.getElementById("order-success-text");
  if (!banner) return;
  if (textEl) {
    textEl.innerText = txRef
      ? `Order ${txRef} confirmed! Thank you for supporting Ethiopian craftswomen.`
      : "Thank you for supporting Ethiopian craftswomen.";
  }
  banner.style.display = "block";
}

function normalizeOrderImage(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!url) return "/images/homepage1.jpg";
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)/i.test(url)) {
    const match = url.match(/\/+(?:images?|image)\/+(.+)$/i);
    if (match) return `/images/${match[1]}`;
  }
  if (/^https?:\/\//i.test(url) || url.startsWith("data:") || url.startsWith("/images/")) {
    return url;
  }
  return `/images/${url.replace(/^\/?(?:images?|image)\/+/, "")}`;
}

function formatOrderStatus(rawStatus) {
  const normalized = String(rawStatus || "pending").toLowerCase().trim();
  if (normalized === "paid") return { key: "paid", label: "Paid" };
  if (normalized === "failed") return { key: "failed", label: "Failed" };
  return { key: "pending", label: "Pending" };
}

export async function loadUserOrders(explicitUserId) {
  const containerEl = document.getElementById("orders-container");
  const countEl = document.getElementById("user-orders-count");
  if (!containerEl) return;

  let userId = explicitUserId || getCurrentSession()?.user?.id || null;
  if (!userId && supabase) {
    const { data } = await supabase.auth.getUser();
    userId = data?.user?.id || null;
  }

  if (!supabase || !userId) {
    containerEl.innerHTML =
      '<p style="color: #777; font-size: 14px;">No orders yet.</p>';
    if (countEl) countEl.innerText = "0";
    return;
  }

  containerEl.innerHTML =
    '<p style="color: #777; font-size: 14px;">Loading your orders...</p>';

  const { orders, error } = await getUserOrders(userId);

  if (error) {
    containerEl.innerHTML =
      '<p style="color: #ce3a3a; font-size: 13px;">Could not load orders right now.</p>';
    return;
  }

  if (countEl) countEl.innerText = String(orders.length);

  if (orders.length === 0) {
    containerEl.innerHTML = `
      <div class="orders-empty-state">
        <p>You haven't made any purchases yet.</p>
        <a href="#" class="browse-shop-btn" data-page="kemis-page">Browse Shop</a>
      </div>
    `;
    return;
  }

  containerEl.innerHTML = orders
    .map((order) => {
      const shortOrderId = String(order.id || "")
        .slice(0, 8)
        .toUpperCase();
      const dateLabel = new Date(order.created_at).toLocaleDateString(
        "en-US",
        { year: "numeric", month: "short", day: "numeric" }
      );
      const statusInfo = formatOrderStatus(order.status);
      const orderItems = order.order_items || [];

      const thumbnailsHtml = orderItems
        .map((item) => {
          const productName = escapeHtml(item.products?.name || "Item");
          const productImg = escapeHtml(
            normalizeOrderImage(item.products?.image_url)
          );
          return `
            <div class="order-thumb-chip" title="${productName} × ${item.quantity}">
              <img src="${productImg}" alt="${productName}" class="order-item-thumb" />
              <span class="order-thumb-qty">×${item.quantity}</span>
            </div>
          `;
        })
        .join("");

      const itemsListHtml = orderItems
        .map((item) => {
          const productName = escapeHtml(item.products?.name || "Item");
          return `<div class="order-item-row">
            <span>${productName} × ${item.quantity}</span>
            <span>${item.price_at_purchase} Birr</span>
          </div>`;
        })
        .join("");

      return `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <strong title="${escapeHtml(order.id)}">Order #${escapeHtml(shortOrderId)}</strong>
              <div class="order-date">${dateLabel}</div>
            </div>
            <span class="order-status-badge status-${statusInfo.key}">${statusInfo.label}</span>
          </div>
          ${
            thumbnailsHtml
              ? `<div class="order-thumbnails-strip">${thumbnailsHtml}</div>`
              : ""
          }
          <div class="order-items-list">
            ${itemsListHtml || '<div class="order-item-row"><span>Order items recorded</span></div>'}
          </div>
          <div class="order-card-footer">
            <span>Total Price</span>
            <strong>${order.total_amount} Birr</strong>
          </div>
        </div>
      `;
    })
    .join("");
}

export async function updateProfileUI(session) {
  const displayNameEl = document.getElementById("user-display-name");
  const displayEmailEl = document.getElementById("user-display-email");
  const roleBadgeEl = document.getElementById("user-role-badge");

  if (session?.user) {
    showAuthNotice("");
    showAuthScreen("auth-dashboard");

    const user = session.user;
    let fullName = user.user_metadata?.full_name || "";
    let isSeller = Boolean(user.user_metadata?.is_seller);

    if (supabase) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, is_seller, role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        fullName = profile.full_name || fullName;
        isSeller = Boolean(profile.is_seller);
      }
    }

    if (displayNameEl) {
      displayNameEl.innerText = fullName
        ? `Welcome, ${fullName}!`
        : "Welcome back!";
    }
    if (displayEmailEl) {
      displayEmailEl.innerText = user.email || "";
    }
    if (roleBadgeEl) {
      roleBadgeEl.innerText = isSeller
        ? "Account Type: Craftswoman / Seller"
        : "Account Type: Buyer";
    }

    await loadUserOrders(user.id);
  } else {
    if (displayNameEl) displayNameEl.innerText = "Welcome back!";
    if (displayEmailEl) displayEmailEl.innerText = "";
    if (roleBadgeEl) roleBadgeEl.innerText = "";
    const banner = document.getElementById("order-success-banner");
    if (banner) banner.style.display = "none";
    await loadUserOrders(null);

    const loginCard = document.getElementById("auth-login");
    const noticeEl = document.getElementById("auth-redirect-msg");
    const hasNotice = noticeEl && noticeEl.style.display === "block";
    if (!hasNotice && (!loginCard || loginCard.style.display === "none")) {
      showAuthScreen("auth-welcome");
    }
  }
}

export async function handleSignup() {
  const name = document.getElementById("signup-name")?.value.trim() || "";
  const email = document.getElementById("signup-email")?.value.trim() || "";
  const password = document.getElementById("signup-pass")?.value.trim() || "";
  const isSeller = Boolean(
    document.getElementById("signup-is-seller")?.checked
  );

  setInlineError("signup-error", "");
  setInlineError("signup-error-line", "");

  if (!name || !email || !password) {
    setInlineError("signup-error", "Please fill in your name, email, and password.");
    return;
  }

  if (!isSupabaseConfigured || !supabase) {
    setInlineError("signup-error", "Supabase is not configured in .env.");
    return;
  }

  const submitBtn = document.getElementById("signup-submit-btn");
  if (submitBtn) submitBtn.disabled = true;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          is_seller: isSeller,
        },
      },
    });

    if (error) {
      setInlineError("signup-error", error.message);
      return;
    }

    if (data.user && data.session) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          email: data.user.email || email,
          full_name: name,
          is_seller: isSeller,
          role: isSeller ? "seller" : "buyer",
        },
        { onConflict: "id" }
      );

      if (profileError) {
        console.warn("Could not save profile preference:", profileError.message);
      }

      setCurrentSession(data.session);
      await updateProfileUI(data.session);
    } else {
      alert(
        "Signup successful! Please check your email to verify your account, then log in."
      );
      showAuthScreen("auth-login");
    }
  } catch (err) {
    setInlineError("signup-error", "An unexpected error occurred during signup.");
    console.error(err);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

export async function handleLogin() {
  const email = document.getElementById("login-email")?.value.trim() || "";
  const password = document.getElementById("login-pass")?.value.trim() || "";

  setInlineError("login-error", "");

  if (!email || !password) {
    setInlineError("login-error", "Please enter both email and password.");
    return;
  }

  if (!isSupabaseConfigured || !supabase) {
    setInlineError("login-error", "Supabase is not configured in .env.");
    return;
  }

  const submitBtn = document.getElementById("login-submit-btn");
  if (submitBtn) submitBtn.disabled = true;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setInlineError("login-error", error.message);
      return;
    }

    showAuthNotice("");
    setCurrentSession(data.session);
    await updateProfileUI(data.session);
  } catch (err) {
    setInlineError("login-error", "An unexpected error occurred during login.");
    console.error(err);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

export async function handleLogout() {
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }
  }
  setCurrentSession(null);
  showAuthNotice("");
  await updateProfileUI(null);
  showAuthScreen("auth-login");
}

export function initProfileAuth() {
  window.showAuthScreen = showAuthScreen;
  window.handleSignup = handleSignup;
  window.handleLogin = handleLogin;
  window.handleLogout = handleLogout;
}
