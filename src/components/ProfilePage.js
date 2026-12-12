import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import { getCurrentSession, setCurrentSession } from "../lib/authState.js";
import { addToCart, showToast } from "./CartSidebar.js";
import { openConfirmModal, openEditProductModal } from "./Modals.js";
import { refreshNavbarVisibility, updateNavbarAuth } from "./Navbar.js";
import { loadProductCatalog } from "./ProductCatalog.js";
import { showPage } from "../utils/navigation.js";
import {
  getUserOrders,
  getSellerSales as fetchSellerSales,
  getSellerProducts,
  updateSellerProduct,
  deleteProduct as deleteSellerProductRecord,
  getSavedItems,
  toggleSavedItem,
  toggleOrderItemShipped,
  PLATFORM_FEE_RATE,
} from "../utils/orderService.js";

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
                style="width: auto; accent-color: #064E3B; cursor: pointer"
              />
              <label
                for="signup-is-seller"
                style="
                  margin: 0;
                  font-size: 14px;
                  color: #1A1A1A;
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
            <div class="auth-divider">
              <span>Or continue with Google</span>
            </div>
            <div class="social-icons">
              <button
                id="google-signup-btn"
                class="social-btn google-btn google-pill-btn"
                type="button"
                aria-label="Continue with Google"
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
                  alt="Google"
                  class="social-img"
                />
                <span>Continue with Google</span>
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
            <p>Welcome to Gulit market</p>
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
            <div class="auth-divider">
              <span>Or continue with Google</span>
            </div>
            <div class="social-icons">
              <button
                id="google-login-btn"
                class="social-btn google-btn google-pill-btn"
                type="button"
                aria-label="Continue with Google"
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
                  alt="Google"
                  class="social-img"
                />
                <span>Continue with Google</span>
              </button>
            </div>
          </div>
        </div>

        <!-- SCREEN 4: MODERN E-COMMERCE DASHBOARD -->
        <div id="auth-dashboard" class="dashboard-shell" style="display: none">
          <div id="order-success-banner" class="order-success-banner" style="display: none;">
            <div class="success-checkmark">✓</div>
            <h3>Payment Successful!</h3>
            <p id="order-success-text">Thank you for supporting Ethiopian craftswomen.</p>
          </div>

          <!-- Header Banner -->
          <div class="dashboard-hero-banner">
            <div class="dashboard-user-identity">
              <div class="dashboard-avatar-circle" id="dashboard-avatar-initial">G</div>
              <div class="dashboard-user-meta">
                <span class="dashboard-eyebrow">GULIT MEMBER ACCOUNT</span>
                <h2 id="user-display-name">Welcome back!</h2>
                <p id="user-display-email" class="dashboard-email"></p>
                <span id="user-role-badge" class="dashboard-role-pill">Buyer</span>
              </div>
            </div>
            <div class="dashboard-header-actions">
              <button
                type="button"
                id="dashboard-settings-btn"
                class="dashboard-outline-btn"
                data-dashboard-route="settings"
              >
                Settings
              </button>
              <button
                type="button"
                class="dashboard-logout-btn"
                onclick="handleLogout()"
              >
                Logout
              </button>
            </div>
          </div>

          <!-- Mobile Top Tabs (Shown on Mobile/Tablet) -->
          <div id="dashboard-tabs" class="dashboard-tabs dashboard-mobile-tabs">
            <button
              type="button"
              class="dashboard-tab-btn active"
              data-dashboard-route="activity"
            >
              My Activity
            </button>
            <button
              type="button"
              class="dashboard-tab-btn"
              data-dashboard-route="orders"
            >
              Orders
            </button>
            <button
              type="button"
              id="seller-console-tab"
              class="dashboard-tab-btn"
              data-dashboard-route="shop"
              style="display: none"
            >
              Shop Manager
            </button>
            <button
              type="button"
              class="dashboard-tab-btn"
              data-dashboard-route="settings"
            >
              Settings
            </button>
          </div>

          <!-- Workspace: Desktop Left Sidebar + Main Content -->
          <div class="dashboard-workspace">
            <aside class="dashboard-sidebar" aria-label="Dashboard navigation">
              <button
                type="button"
                class="dashboard-sidebar-item active"
                data-dashboard-route="activity"
              >
                <span class="sidebar-item-label">
                  <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.5" />
                    <rect x="14" y="3" width="7" height="7" rx="1.5" />
                    <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  </svg>
                  <span>Activity</span>
                </span>
              </button>
              <button
                type="button"
                class="dashboard-sidebar-item"
                data-dashboard-route="orders"
              >
                <span class="sidebar-item-label">
                  <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 7h12l1 13H5L6 7z" />
                    <path d="M9 7V5a3 3 0 0 1 6 0v2" />
                  </svg>
                  <span>Orders</span>
                </span>
              </button>
              <button
                type="button"
                id="sidebar-shop-tab"
                class="dashboard-sidebar-item"
                data-dashboard-route="shop"
                style="display: none"
              >
                <span class="sidebar-item-label">
                  <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 9l1.5-5h15L21 9" />
                    <path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9" />
                    <path d="M9 21V13h6v8" />
                  </svg>
                  <span>Shop Manager</span>
                </span>
              </button>
              <button
                type="button"
                class="dashboard-sidebar-item"
                data-dashboard-route="settings"
              >
                <span class="sidebar-item-label">
                  <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.72 0-1.25.4-1.51 1z" />
                  </svg>
                  <span>Settings</span>
                </span>
              </button>
              <div class="sidebar-divider"></div>
              <button
                type="button"
                class="dashboard-sidebar-item logout"
                onclick="handleLogout()"
              >
                <span class="sidebar-item-label">
                  <svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>Logout</span>
                </span>
              </button>
            </aside>

            <div class="dashboard-main-content">
              <!-- TAB 1: MY ACTIVITY (Orders + Saved Items) -->
              <div id="my-activity-tab" class="dashboard-tab-panel">
                <div class="dashboard-grid-two">
                  <!-- Recent Orders Card -->
                  <div id="my-orders-section" class="dashboard-card">
                    <div class="dashboard-card-header">
                      <h3>Recent Orders</h3>
                      <span class="dashboard-count-pill">
                        <span id="user-orders-count">0</span> orders
                      </span>
                    </div>
                    <div id="orders-container" class="my-orders-list">
                      <p style="color: #777; font-size: 14px;">Loading your orders...</p>
                    </div>
                  </div>

                  <!-- Saved Items Card -->
                  <div id="saved-items-section" class="dashboard-card">
                    <div class="dashboard-card-header">
                      <h3>Saved Items</h3>
                      <span class="dashboard-count-pill">
                        <span id="user-saved-count">0</span> saved
                      </span>
                    </div>
                    <div id="saved-items-container" class="my-orders-list">
                      <p style="color: #777; font-size: 14px;">Loading saved items...</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- TAB 2: SHOP MANAGER (Visible ONLY to Sellers) -->
              <div id="shop-manager-tab" class="dashboard-tab-panel" style="display: none">
                <div id="seller-console-section" class="seller-console-section">
                  <!-- Stats Tiles -->
                  <div class="seller-stats-grid">
                    <div class="seller-stat-box">
                      <span class="seller-stat-label">Total Revenue</span>
                      <strong id="seller-total-revenue" class="seller-stat-value">0 Birr</strong>
                    </div>
                    <div class="seller-stat-box">
                      <span class="seller-stat-label">Items Sold</span>
                      <strong id="seller-total-sales" class="seller-stat-value">0</strong>
                    </div>
                    <div class="seller-stat-box">
                      <span class="seller-stat-label">Active Listings</span>
                      <strong id="seller-total-products" class="seller-stat-value">0</strong>
                    </div>
                  </div>

                  <div class="dashboard-grid-two" style="margin-top: 20px;">
                    <!-- New Sale Alerts (Waiting to be shipped) -->
                    <div id="seller-sale-alerts-card" class="dashboard-card">
                      <div class="dashboard-card-header">
                        <h3>New Sale Alerts</h3>
                        <span class="dashboard-count-pill gold">
                          <span id="seller-pending-ship-count">0</span> to ship
                        </span>
                      </div>
                      <div id="seller-sales-container" class="my-orders-list">
                        <p style="color: #777; font-size: 14px;">Loading sale alerts...</p>
                      </div>
                    </div>

                    <!-- Manage Products -->
                    <div id="seller-manage-products-card" class="dashboard-card">
                      <div class="dashboard-card-header">
                        <h3>Manage Products</h3>
                        <button
                          type="button"
                          class="dashboard-outline-btn"
                          data-page="upload-page"
                        >
                          + Add Craft
                        </button>
                      </div>
                      <div id="seller-products-container" class="my-orders-list">
                        <p style="color: #777; font-size: 14px;">Loading your products...</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- TAB 3: ACCOUNT SETTINGS (Standalone Panel) -->
              <div id="account-settings-section" class="dashboard-card dashboard-tab-panel" style="display: none">
                <div class="dashboard-card-header">
                  <h3>Account Settings</h3>
                  <button
                    type="button"
                    id="close-settings-btn"
                    class="dashboard-text-btn"
                    data-dashboard-route="activity"
                  >
                    Back to Dashboard
                  </button>
                </div>
                <form id="account-settings-form" class="settings-form">
                  <div class="settings-avatar-row">
                    <div class="settings-avatar-preview-wrap">
                      <img
                        id="settings-avatar-preview"
                        src=""
                        alt="Profile photo"
                        style="display: none;"
                      />
                      <span id="settings-avatar-initial">G</span>
                    </div>
                    <div class="settings-avatar-upload-controls">
                      <label for="settings-avatar-input" class="dashboard-outline-btn" style="display: inline-block;">
                        Upload Profile Photo
                      </label>
                      <input
                        type="file"
                        id="settings-avatar-input"
                        accept="image/*"
                        style="display: none;"
                      />
                      <span class="order-date">PNG or JPG up to 5MB</span>
                    </div>
                  </div>

                  <div class="input-group">
                    <label for="settings-full-name">Full Name</label>
                    <input type="text" id="settings-full-name" placeholder="Your full name" />
                  </div>

                  <div class="input-group">
                    <label for="settings-phone">Phone Number</label>
                    <input type="tel" id="settings-phone" placeholder="+251 9XX XXX XXX" />
                  </div>

                  <label class="settings-checkbox-row">
                    <input type="checkbox" id="settings-is-seller" />
                    <span>I am a Craftswoman / Seller (Enable Shop Manager)</span>
                  </label>

                  <p id="settings-status-msg" class="settings-status-msg" style="display: none;"></p>
                  <button
                    type="submit"
                    id="settings-submit-btn"
                    class="hero-cta-primary"
                    style="border: none; cursor: pointer; align-self: flex-start;"
                  >
                    Update
                  </button>
                </form>
              </div>
            </div>
          </div>

          <p id="login-error-line" class="auth-error-text"></p>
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

  const isAuthFocus =
    screenId === "auth-login" ||
    screenId === "auth-signup" ||
    screenId === "auth-welcome";
  document.body.classList.toggle("auth-blur-active", isAuthFocus);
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

function normalizeOrderImage(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!url) return "/images/homepage1.jpg";
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)/i.test(url)) {
    const match = url.match(/\/+(?:images?|image)\/+(.+)$/i);
    if (match) return `/images/${match[1]}`;
  }
  if (
    /^https?:\/\//i.test(url) ||
    /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(url) ||
    url.startsWith("/images/")
  ) {
    return url;
  }
  if (/^(?:javascript|vbscript|data):/i.test(url)) {
    return "/images/homepage1.jpg";
  }
  return `/images/${url.replace(/^\/?(?:images?|image)\/+/, "")}`;
}

function formatOrderStatus(rawStatus) {
  const normalized = String(rawStatus || "pending").toLowerCase().trim();
  if (normalized === "paid") return { key: "paid", label: "Paid" };
  if (normalized === "failed") return { key: "failed", label: "Failed" };
  return { key: "pending", label: "Pending" };
}

function formatMoney(value) {
  const num = Number(value) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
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

let activeDashboardTab = "activity";

export function setActiveDashboardTab(tabName) {
  const normalized =
    tabName === "my-activity-tab" || tabName === "dashboard"
      ? "activity"
      : tabName === "shop-manager-tab"
        ? "shop"
        : tabName || "activity";

  activeDashboardTab = normalized;

  const activityPanel = document.getElementById("my-activity-tab");
  const shopPanel = document.getElementById("shop-manager-tab");
  const settingsPanel = document.getElementById("account-settings-section");

  if (normalized === "settings") {
    if (activityPanel) activityPanel.style.display = "none";
    if (shopPanel) shopPanel.style.display = "none";
    if (settingsPanel) settingsPanel.style.display = "block";
  } else if (normalized === "shop") {
    if (activityPanel) activityPanel.style.display = "none";
    if (settingsPanel) settingsPanel.style.display = "none";
    if (shopPanel) shopPanel.style.display = "block";
    loadSellerConsole();
  } else {
    if (shopPanel) shopPanel.style.display = "none";
    if (settingsPanel) settingsPanel.style.display = "none";
    if (activityPanel) activityPanel.style.display = "block";
    loadUserOrders();
    loadSavedItems();

    if (normalized === "orders") {
      const ordersEl = document.getElementById("my-orders-section");
      if (ordersEl) {
        setTimeout(() => {
          ordersEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    }
  }

  document.querySelectorAll("[data-dashboard-route]").forEach((btn) => {
    btn.classList.toggle(
      "active",
      btn.getAttribute("data-dashboard-route") === normalized
    );
  });
}

export function switchDashboardTab(tabId) {
  setActiveDashboardTab(tabId);
}

export function openDashboardView(action) {
  showAuthScreen("auth-dashboard");
  if (action === "settings") {
    setActiveDashboardTab("settings");
  } else if (action === "orders") {
    setActiveDashboardTab("orders");
  } else {
    setActiveDashboardTab("activity");
  }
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
        <a href="#kemis" class="browse-shop-btn" data-page="kemis-page">Browse Shop</a>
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
          const safeQty = Math.max(1, Number(item.quantity) || 1);
          return `
            <div class="order-thumb-chip" title="${productName} × ${safeQty}">
              <img src="${productImg}" alt="${productName}" class="order-item-thumb" />
              <span class="order-thumb-qty">×${safeQty}</span>
            </div>
          `;
        })
        .join("");

      const itemsListHtml = orderItems
        .map((item) => {
          const productName = escapeHtml(item.products?.name || "Item");
          const productId = escapeHtml(
            item.product_id || item.products?.id || ""
          );
          const safeQty = Math.max(1, Number(item.quantity) || 1);
          const safeItemPrice = escapeHtml(formatMoney(item.price_at_purchase));
          return `<div class="order-item-row">
            <span class="order-item-label">${productName} × ${safeQty}</span>
            <div class="order-item-right">
              <span class="order-item-price">${safeItemPrice} Birr</span>
              ${
                productId
                  ? `<button type="button" class="btn-buy-again" data-id="${productId}">
                      <i class="fas fa-rotate-right" aria-hidden="true"></i>
                      <span>Buy Again</span>
                    </button>`
                  : ""
              }
            </div>
          </div>`;
        })
        .join("");

      const allShipped =
        orderItems.length > 0 && orderItems.every((i) => Boolean(i.is_shipped));
      const anyShipped = orderItems.some((i) => Boolean(i.is_shipped));
      const isPaid = statusInfo.key === "paid";
      const isFailed = statusInfo.key === "failed";

      let progressPct = 25;
      let progressLabel = "Order Placed";
      if (isFailed) {
        progressPct = 100;
        progressLabel = "Payment Failed";
      } else if (allShipped) {
        progressPct = 100;
        progressLabel = "Shipped";
      } else if (anyShipped) {
        progressPct = 75;
        progressLabel = "Partially Shipped";
      } else if (isPaid) {
        progressPct = 60;
        progressLabel = "Confirmed • Preparing Shipment";
      }

      return `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <strong title="${escapeHtml(order.id)}">Order #${escapeHtml(shortOrderId)}</strong>
              <div class="order-date">${escapeHtml(dateLabel)}</div>
            </div>
            <span class="order-status-badge status-${escapeHtml(statusInfo.key)}">${escapeHtml(statusInfo.label)}</span>
          </div>
          ${
            thumbnailsHtml
              ? `<div class="order-thumbnails-strip">${thumbnailsHtml}</div>`
              : ""
          }
          <div class="order-shipping-progress ${isFailed ? "failed" : ""}">
            <div class="shipping-progress-header">
              <span>Shipping Progress</span>
              <strong>${escapeHtml(progressLabel)}</strong>
            </div>
            <div class="shipping-progress-track">
              <div class="shipping-progress-fill" style="width: ${Number(progressPct) || 0}%;"></div>
            </div>
            <div class="shipping-progress-steps">
              <span>Placed</span>
              <span>Paid</span>
              <span>Shipped</span>
            </div>
          </div>
          <div class="order-items-list">
            ${itemsListHtml || '<div class="order-item-row"><span>Order items recorded</span></div>'}
          </div>
          <div class="order-card-footer">
            <span>Total Price</span>
            <strong>${escapeHtml(formatMoney(order.total_amount))} Birr</strong>
          </div>
        </div>
      `;
    })
    .join("");
}

export async function loadSavedItems(explicitUserId) {
  const containerEl = document.getElementById("saved-items-container");
  const countEl = document.getElementById("user-saved-count");
  if (!containerEl) return;

  let userId = explicitUserId || getCurrentSession()?.user?.id || null;
  if (!userId && supabase) {
    const { data } = await supabase.auth.getUser();
    userId = data?.user?.id || null;
  }

  if (!supabase || !userId) {
    if (countEl) countEl.innerText = "0";
    containerEl.innerHTML =
      '<div class="orders-empty-state"><p>No saved items yet.</p></div>';
    return;
  }

  const { items, error } = await getSavedItems(userId);
  if (error || !items || items.length === 0) {
    if (countEl) countEl.innerText = "0";
    containerEl.innerHTML = `
      <div class="orders-empty-state">
        <p>No saved items yet. Tap the heart on any craft to save it here.</p>
        <a href="#kemis" class="browse-shop-btn" data-page="kemis-page">Explore Crafts</a>
      </div>
    `;
    return;
  }

  if (countEl) countEl.innerText = String(items.length);

  containerEl.innerHTML = items
    .filter((entry) => Boolean(entry.products))
    .map((entry) => {
      const p = entry.products;
      const name = escapeHtml(p.name);
      const img = escapeHtml(normalizeOrderImage(p.image_url));
      const price = formatMoney(p.price);

      return `
        <div class="saved-item-card">
          <div class="saved-item-left">
            <img src="${img}" alt="${name}" class="saved-item-thumb" />
            <div class="saved-item-meta">
              <strong>${name}</strong>
              <span class="saved-item-price">${price} Birr</span>
            </div>
          </div>
          <div class="saved-item-actions">
            <button
              type="button"
              class="cart-btn saved-add-cart-btn"
              data-id="${escapeHtml(p.id)}"
              data-name="${name}"
              data-price="${price}"
            >
              Add to Cart
            </button>
            <button
              type="button"
              class="saved-remove-btn"
              data-remove-saved-id="${escapeHtml(p.id)}"
            >
              Remove
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

export async function getSellerSales(explicitSellerId) {
  let sellerId = explicitSellerId || getCurrentSession()?.user?.id || null;
  if (!sellerId && supabase) {
    const { data } = await supabase.auth.getUser();
    sellerId = data?.user?.id || null;
  }
  return fetchSellerSales(sellerId);
}

const managedProductsById = new Map();

function renderManageProductsList(products) {
  const productsContainer = document.getElementById("seller-products-container");
  if (!productsContainer) return;

  managedProductsById.clear();

  if (!products || products.length === 0) {
    productsContainer.innerHTML = `
      <div class="orders-empty-state">
        <p>You haven't uploaded any crafts yet.</p>
        <a href="#" class="browse-shop-btn" data-page="upload-page">Upload First Craft</a>
      </div>
    `;
    return;
  }

  productsContainer.innerHTML = products
    .map((p) => {
      managedProductsById.set(String(p.id), p);
      const id = escapeHtml(p.id);
      const name = escapeHtml(p.name);
      const img = escapeHtml(normalizeOrderImage(p.image_url));
      const price = formatMoney(p.price);
      const category = escapeHtml(p.category || "");

      return `
        <div class="seller-sale-card" data-managed-product-id="${id}">
          <div class="seller-sale-top">
            <div class="order-item-info">
              <img src="${img}" alt="${name}" class="order-item-thumb" />
              <div>
                <strong>${name}</strong>
                <div class="order-date">${category} • ${price} Birr</div>
              </div>
            </div>
            <div class="manage-product-actions">
              <button
                type="button"
                class="product-edit-btn"
                data-edit-product-id="${id}"
                aria-label="Edit ${name}"
                title="Edit listing"
              >
                <i class="fas fa-pen" aria-hidden="true"></i>
                <span>Edit</span>
              </button>
              <button
                type="button"
                class="product-delete-btn"
                data-delete-product-id="${id}"
                aria-label="Delete ${name}"
                title="Delete listing"
              >
                <i class="fas fa-trash-alt" aria-hidden="true"></i>
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

export async function deleteProduct(productId) {
  return deleteSellerProductRecord(productId);
}

export async function loadSellerConsole(explicitSellerId) {
  const containerEl = document.getElementById("seller-sales-container");
  const totalProductsEl = document.getElementById("seller-total-products");
  const totalSalesEl = document.getElementById("seller-total-sales");
  const totalRevenueEl = document.getElementById("seller-total-revenue");
  const pendingShipCountEl = document.getElementById("seller-pending-ship-count");

  let sellerId = explicitSellerId || getCurrentSession()?.user?.id || null;
  if (!sellerId && supabase) {
    const { data } = await supabase.auth.getUser();
    sellerId = data?.user?.id || null;
  }

  if (!supabase || !sellerId) {
    if (totalProductsEl) totalProductsEl.innerText = "0";
    if (totalSalesEl) totalSalesEl.innerText = "0";
    if (totalRevenueEl) totalRevenueEl.innerText = "0 Birr";
    if (pendingShipCountEl) pendingShipCountEl.innerText = "0";
    renderManageProductsList([]);
    if (containerEl) {
      containerEl.innerHTML =
        '<p style="color: #777; font-size: 14px;">No sales yet.</p>';
    }
    return;
  }

  if (containerEl) {
    containerEl.innerHTML =
      '<p style="color: #777; font-size: 14px;">Loading sale alerts...</p>';
  }

  const [productsResult, salesResult] = await Promise.all([
    getSellerProducts(sellerId),
    getSellerSales(sellerId),
  ]);

  const sellerProducts = productsResult.products || [];
  if (totalProductsEl) totalProductsEl.innerText = String(sellerProducts.length);
  renderManageProductsList(sellerProducts);

  const { sales, error } = salesResult;
  if (error) {
    if (containerEl) {
      containerEl.innerHTML =
        '<p style="color: #ce3a3a; font-size: 13px;">Could not load seller sales right now.</p>';
    }
    return;
  }

  const totalItemsSold = sales.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );
  const totalRevenue = sales.reduce(
    (sum, item) =>
      sum + Number(item.price_at_purchase || 0) * (Number(item.quantity) || 1),
    0
  );
  const pendingShipmentSales = sales.filter((item) => !item.is_shipped);

  if (totalSalesEl) totalSalesEl.innerText = String(totalItemsSold);
  if (totalRevenueEl) totalRevenueEl.innerText = `${formatMoney(totalRevenue)} Birr`;
  if (pendingShipCountEl) {
    pendingShipCountEl.innerText = String(pendingShipmentSales.length);
  }

  if (!containerEl) return;

  if (sales.length === 0) {
    containerEl.innerHTML = `
      <div class="orders-empty-state">
        <p>No paid orders waiting to be shipped yet.</p>
      </div>
    `;
    return;
  }

  // Show unshipped sale alerts first, followed by shipped items
  const orderedSales = [
    ...pendingShipmentSales,
    ...sales.filter((item) => item.is_shipped),
  ];

  containerEl.innerHTML = orderedSales
    .map((item) => {
      const productName = escapeHtml(item.products?.name || "Craft Item");
      const productImg = escapeHtml(
        normalizeOrderImage(item.products?.image_url)
      );
      const quantity = Number(item.quantity) || 1;
      const grossAmount = Number(item.price_at_purchase || 0) * quantity;
      const netEarnings = grossAmount * (1 - PLATFORM_FEE_RATE);
      const buyerEmail = escapeHtml(
        item.orders?.buyer_email || "Email unavailable"
      );
      const isShipped = Boolean(item.is_shipped);
      const dateLabel = item.orders?.created_at
        ? new Date(item.orders.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : "";

      return `
        <div class="seller-sale-card ${isShipped ? "" : "sale-alert-pending"}">
          <div class="seller-sale-top">
            <div class="order-item-info">
              <img src="${productImg}" alt="${productName}" class="order-item-thumb" />
              <div>
                <strong>${productName}</strong>
                <div class="order-date">Qty: ${quantity}${dateLabel ? ` • ${dateLabel}` : ""}</div>
              </div>
            </div>
            <span class="order-status-badge ${isShipped ? "status-paid" : "status-pending"}">
              ${isShipped ? "Shipped" : "Awaiting Shipment"}
            </span>
          </div>
          <div class="seller-sale-meta">
            <div><span>Buyer:</span> <strong>${buyerEmail}</strong></div>
            <div><span>Earnings (after 5% fee):</span> <strong>${formatMoney(netEarnings)} Birr</strong></div>
          </div>
          <div class="seller-sale-actions">
            <button
              type="button"
              class="ship-toggle-btn ${isShipped ? "shipped" : ""}"
              data-order-item-id="${escapeHtml(item.id)}"
              data-shipped="${isShipped ? "true" : "false"}"
            >
              ${isShipped ? "Shipped ✓ (Undo)" : "Mark as Shipped"}
            </button>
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
  const avatarInitialEl = document.getElementById("dashboard-avatar-initial");
  const sellerTabBtn = document.getElementById("seller-console-tab");
  const sidebarShopBtn = document.getElementById("sidebar-shop-tab");
  const settingsNameInput = document.getElementById("settings-full-name");
  const settingsPhoneInput = document.getElementById("settings-phone");
  const settingsSellerCheckbox = document.getElementById("settings-is-seller");
  const settingsAvatarPreview = document.getElementById("settings-avatar-preview");
  const settingsAvatarInitial = document.getElementById("settings-avatar-initial");

  if (session?.user) {
    showAuthNotice("");
    showAuthScreen("auth-dashboard");

    const user = session.user;
    let fullName =
      user.user_metadata?.full_name || user.user_metadata?.name || "";
    let phone = user.user_metadata?.phone || "";
    let avatarUrl =
      user.user_metadata?.avatar_url || user.user_metadata?.picture || "";
    let isSeller = Boolean(user.user_metadata?.is_seller);

    if (supabase) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone, avatar_url, is_seller, role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        fullName = profile.full_name || fullName;
        phone = profile.phone || phone;
        avatarUrl = profile.avatar_url || avatarUrl;
        isSeller = Boolean(profile.is_seller);
      }
    }

    const displayName = (
      fullName ||
      user.user_metadata?.username ||
      "Gulit Member"
    ).trim();
    const initial = (displayName[0] || "G").toUpperCase();
    if (avatarInitialEl) {
      if (avatarUrl) {
        avatarInitialEl.innerHTML = `<img src="${escapeHtml(avatarUrl)}" alt="Avatar" class="nav-avatar-img" referrerpolicy="no-referrer" />`;
      } else {
        avatarInitialEl.innerText = initial;
      }
    }

    if (settingsAvatarPreview && settingsAvatarInitial) {
      settingsAvatarInitial.innerText = initial;
      if (avatarUrl) {
        settingsAvatarPreview.src = avatarUrl;
        settingsAvatarPreview.setAttribute("referrerpolicy", "no-referrer");
        settingsAvatarPreview.style.display = "block";
        settingsAvatarInitial.style.display = "none";
      } else {
        settingsAvatarPreview.style.display = "none";
        settingsAvatarInitial.style.display = "inline";
      }
    }

    if (displayNameEl) {
      displayNameEl.innerText = `Welcome back, ${displayName}`;
    }
    if (displayEmailEl) {
      displayEmailEl.innerText = isSeller ? `@${displayName} • Craftswoman` : `@${displayName}`;
      displayEmailEl.style.display = "block";
    }
    if (roleBadgeEl) {
      roleBadgeEl.innerText = isSeller ? "Craftswoman / Seller" : "Buyer";
    }

    updateNavbarAuth(session, displayName, avatarUrl);

    if (settingsNameInput) settingsNameInput.value = fullName;
    if (settingsPhoneInput) settingsPhoneInput.value = phone;
    if (settingsSellerCheckbox) settingsSellerCheckbox.checked = isSeller;

    if (sellerTabBtn) {
      sellerTabBtn.style.display = isSeller ? "inline-flex" : "none";
    }
    if (sidebarShopBtn) {
      sidebarShopBtn.style.display = isSeller ? "flex" : "none";
    }

    if (!isSeller && activeDashboardTab === "shop") {
      activeDashboardTab = "activity";
    }

    setActiveDashboardTab(activeDashboardTab);
  } else {
    activeDashboardTab = "activity";
    if (displayNameEl) displayNameEl.innerText = "Welcome back!";
    if (displayEmailEl) displayEmailEl.innerText = "";
    if (roleBadgeEl) roleBadgeEl.innerText = "Buyer";
    if (sellerTabBtn) sellerTabBtn.style.display = "none";
    if (sidebarShopBtn) sidebarShopBtn.style.display = "none";
    setActiveDashboardTab("activity");
    const banner = document.getElementById("order-success-banner");
    if (banner) banner.style.display = "none";
    await Promise.all([
      loadUserOrders(null),
      loadSavedItems(null),
      loadSellerConsole(null),
    ]);

    const loginCard = document.getElementById("auth-login");
    const signupCard = document.getElementById("auth-signup");
    const noticeEl = document.getElementById("auth-redirect-msg");
    const hasNotice = noticeEl && noticeEl.style.display === "block";
    const isAuthFormVisible =
      (loginCard && loginCard.style.display !== "none") ||
      (signupCard && signupCard.style.display !== "none");
    if (!hasNotice && !isAuthFormVisible) {
      showAuthScreen("auth-welcome");
    }
  }
}

async function completeAuthenticatedSession(session, fallbackName = "") {
  showAuthNotice("");
  setCurrentSession(session);
  refreshNavbarVisibility(true);
  updateNavbarAuth(session, fallbackName);
  await updateProfileUI(session);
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
    setInlineError(
      "signup-error",
      "Please fill in your name, email, and password."
    );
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
          username: name,
          is_seller: isSeller,
        },
      },
    });

    if (error) {
      setInlineError("signup-error", error.message);
      return;
    }

    let activeSession = data.session || null;
    if (!activeSession) {
      const { data: loginData, error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        setInlineError("signup-error", loginError.message);
        return;
      }
      activeSession = loginData?.session || null;
    }

    const activeUser = activeSession?.user || data.user;
    if (activeUser) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: activeUser.id,
          email: activeUser.email || email,
          full_name: name,
          is_seller: isSeller,
          role: isSeller ? "seller" : "buyer",
        },
        { onConflict: "id" }
      );

      if (profileError) {
        console.warn("Could not save profile preference:", profileError.message);
      }
    }

    const signupNameInput = document.getElementById("signup-name");
    const signupEmailInput = document.getElementById("signup-email");
    const signupPassInput = document.getElementById("signup-pass");
    const signupSellerCheckbox = document.getElementById("signup-is-seller");
    if (signupNameInput) signupNameInput.value = "";
    if (signupEmailInput) signupEmailInput.value = "";
    if (signupPassInput) signupPassInput.value = "";
    if (signupSellerCheckbox) signupSellerCheckbox.checked = false;

    if (activeSession) {
      await completeAuthenticatedSession(activeSession, name);
      showToast(`Welcome to the Gulit Community, ${name}! 🇪🇹`);
      await showPage("home-section");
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

    await completeAuthenticatedSession(data.session);
  } catch (err) {
    setInlineError("login-error", "An unexpected error occurred during login.");
    console.error(err);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

export async function handleGoogleLogin() {
  setInlineError("login-error", "");
  setInlineError("signup-error", "");

  if (!isSupabaseConfigured || !supabase) {
    const msg = "Supabase is not configured in .env.";
    setInlineError("login-error", msg);
    setInlineError("signup-error", msg);
    return;
  }

  try {
    sessionStorage.setItem("gulit_oauth_provider", "google");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      sessionStorage.removeItem("gulit_oauth_provider");
      setInlineError("login-error", error.message);
      setInlineError("signup-error", error.message);
    }
  } catch (err) {
    sessionStorage.removeItem("gulit_oauth_provider");
    const msg = "Unable to connect to Google login. Please try again.";
    setInlineError("login-error", msg);
    setInlineError("signup-error", msg);
    console.error(err);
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
  refreshNavbarVisibility(false);
  updateNavbarAuth(null);
  showAuthNotice("");
  await updateProfileUI(null);
  showAuthScreen("auth-login");
}

export function initProfileAuth() {
  const googleLoginBtn = document.getElementById("google-login-btn");
  const googleSignupBtn = document.getElementById("google-signup-btn");
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", handleGoogleLogin);
  }
  if (googleSignupBtn) {
    googleSignupBtn.addEventListener("click", handleGoogleLogin);
  }

  document.addEventListener("change", (e) => {
    if (e.target?.id !== "settings-avatar-input") return;
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = document.getElementById("settings-avatar-preview");
    const initialEl = document.getElementById("settings-avatar-initial");
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (preview) {
        preview.src = ev.target?.result || "";
        preview.style.display = "block";
      }
      if (initialEl) initialEl.style.display = "none";
    };
    reader.readAsDataURL(file);
  });

  document.addEventListener("click", async (e) => {
    const routeBtn = e.target.closest("[data-dashboard-route]");
    if (routeBtn) {
      const routeName = routeBtn.getAttribute("data-dashboard-route");
      if (routeName) {
        setActiveDashboardTab(routeName);
      }
      return;
    }

    const shipBtn = e.target.closest(".ship-toggle-btn[data-order-item-id]");
    if (shipBtn) {
      const orderItemId = shipBtn.getAttribute("data-order-item-id");
      const currentlyShipped = shipBtn.getAttribute("data-shipped") === "true";
      if (!orderItemId) return;

      shipBtn.disabled = true;
      shipBtn.innerText = "Updating...";

      const { error } = await toggleOrderItemShipped(
        orderItemId,
        !currentlyShipped
      );
      if (error) {
        alert(`Could not update shipment status: ${error.message}`);
        shipBtn.disabled = false;
        shipBtn.innerText = currentlyShipped
          ? "Shipped ✓ (Undo)"
          : "Mark as Shipped";
        return;
      }

      await loadSellerConsole();
      return;
    }

    const editBtn = e.target.closest("[data-edit-product-id]");
    if (editBtn) {
      const productId = editBtn.getAttribute("data-edit-product-id");
      const product = managedProductsById.get(String(productId));
      if (!product) return;

      openEditProductModal(product, async (updates) => {
        const { error } = await updateSellerProduct(product.id, updates);
        if (error) {
          const errorEl = document.getElementById("edit-modal-error");
          if (errorEl) {
            errorEl.innerText = `Failed to update product: ${error.message}`;
            errorEl.style.display = "block";
          }
          return false;
        }

        showToast("Product updated successfully");
        await Promise.all([loadSellerConsole(), loadProductCatalog()]);
        return true;
      });
      return;
    }

    const deleteBtn = e.target.closest("[data-delete-product-id]");
    if (deleteBtn) {
      const productId = deleteBtn.getAttribute("data-delete-product-id");
      if (!productId) return;

      const confirmed = await openConfirmModal({
        title: "Delete Listing",
        message: "Are you sure you want to delete this listing?",
        confirmText: "Delete",
        cancelText: "Cancel",
      });
      if (!confirmed) return;

      deleteBtn.disabled = true;
      const { error } = await deleteProduct(productId);
      if (error) {
        showToast(`Could not delete product: ${error.message}`);
        deleteBtn.disabled = false;
        return;
      }

      showToast("Listing removed.");
      await Promise.all([loadSellerConsole(), loadProductCatalog()]);
      return;
    }

    const removeSavedBtn = e.target.closest("[data-remove-saved-id]");
    if (removeSavedBtn) {
      const productId = removeSavedBtn.getAttribute("data-remove-saved-id");
      const session = getCurrentSession();
      if (!session?.user || !productId) return;
      await toggleSavedItem(session.user.id, productId);
      await loadSavedItems(session.user.id);
      return;
    }

    const buyAgainBtn = e.target.closest(".btn-buy-again");
    if (buyAgainBtn) {
      const productId = buyAgainBtn.getAttribute("data-id");
      if (!productId) return;

      buyAgainBtn.disabled = true;
      const added = await addToCart(productId);
      buyAgainBtn.disabled = false;

      if (added) {
        showToast("Added to cart again!");
      } else {
        showToast("Unable to add this item right now.");
      }
    }
  });

  document.addEventListener("submit", async (e) => {
    if (e.target?.id === "account-settings-form") {
      e.preventDefault();
      const session = getCurrentSession();
      if (!session?.user || !supabase) return;

      const fullName =
        document.getElementById("settings-full-name")?.value.trim() || "";
      const phone =
        document.getElementById("settings-phone")?.value.trim() || "";
      const isSeller = Boolean(
        document.getElementById("settings-is-seller")?.checked
      );
      const avatarFile = document.getElementById("settings-avatar-input")?.files?.[0];
      const statusMsg = document.getElementById("settings-status-msg");
      const submitBtn = document.getElementById("settings-submit-btn");

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Updating...";
      }

      try {
        let avatarUrl = session.user.user_metadata?.avatar_url || "";

        if (avatarFile) {
          const safeName = avatarFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const filePath = `avatars/${session.user.id}-${Date.now()}-${safeName}`;
          const { error: uploadErr } = await supabase.storage
            .from("product-images")
            .upload(filePath, avatarFile, { cacheControl: "3600", upsert: true });

          if (uploadErr) {
            if (statusMsg) {
              statusMsg.innerText = `Photo upload failed: ${uploadErr.message}`;
              statusMsg.style.color = "#ce3a3a";
              statusMsg.style.display = "block";
            }
            return;
          }

          const { data: urlData } = supabase.storage
            .from("product-images")
            .getPublicUrl(filePath);
          if (urlData?.publicUrl) {
            avatarUrl = urlData.publicUrl;
          }
        }

        const { error: authErr } = await supabase.auth.updateUser({
          data: {
            full_name: fullName,
            phone,
            avatar_url: avatarUrl,
            is_seller: isSeller,
          },
        });

        const { data: authUserData } = await supabase.auth.getUser();
        const verifiedUserId = authUserData?.user?.id;
        if (!verifiedUserId || verifiedUserId !== session.user.id) {
          throw new Error("Session mismatch. Please sign in again.");
        }

        const { error: profErr } = await supabase.from("profiles").upsert(
          {
            id: verifiedUserId,
            email: authUserData.user.email || session.user.email,
            full_name: fullName,
            phone,
            avatar_url: avatarUrl,
            is_seller: isSeller,
            role: isSeller ? "seller" : "buyer",
          },
          { onConflict: "id" }
        );

        if (statusMsg) {
          if (authErr || profErr) {
            statusMsg.innerText = (authErr || profErr).message;
            statusMsg.style.color = "#ce3a3a";
          } else {
            statusMsg.innerText = "Profile updated successfully!";
            statusMsg.style.color = "#064E3B";
          }
          statusMsg.style.display = "block";
        }

        const { data: refreshed } = await supabase.auth.getSession();
        if (refreshed?.session) {
          setCurrentSession(refreshed.session);
          await updateProfileUI(refreshed.session);
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerText = "Update";
        }
      }
    }
  });

  window.showAuthScreen = showAuthScreen;
  window.handleSignup = handleSignup;
  window.handleLogin = handleLogin;
  window.handleGoogleLogin = handleGoogleLogin;
  window.handleLogout = handleLogout;
}
