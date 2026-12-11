import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import { getCurrentSession, setCurrentSession } from "../lib/authState.js";
import { loadProductCatalog } from "./ProductCatalog.js";
import {
  getUserOrders,
  getSellerSales as fetchSellerSales,
  getSellerProducts,
  updateSellerProduct,
  deleteSellerProduct,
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
                data-open-settings="true"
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

          <!-- Role-Based Tabs -->
          <div id="dashboard-tabs" class="dashboard-tabs">
            <button
              type="button"
              class="dashboard-tab-btn active"
              data-dashboard-tab="my-activity-tab"
            >
              My Activity
            </button>
            <button
              type="button"
              id="seller-console-tab"
              class="dashboard-tab-btn"
              data-dashboard-tab="shop-manager-tab"
              style="display: none"
            >
              Shop Manager
            </button>
          </div>

          <!-- TAB 1: MY ACTIVITY (For Everyone) -->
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

            <!-- Account Settings Card (Hidden until Settings is clicked) -->
            <div id="account-settings-section" class="dashboard-card" style="display: none; margin-top: 20px;">
              <div class="dashboard-card-header">
                <h3>Account Settings</h3>
                <button
                  type="button"
                  id="close-settings-btn"
                  class="dashboard-text-btn"
                >
                  Close
                </button>
              </div>
              <form id="account-settings-form" class="settings-form">
                <div class="input-group">
                  <label for="settings-full-name">Full Name</label>
                  <input type="text" id="settings-full-name" placeholder="Your name" />
                </div>
                <label class="settings-checkbox-row">
                  <input type="checkbox" id="settings-is-seller" />
                  <span>I am a Craftswoman / Seller (Enable Shop Manager)</span>
                </label>
                <p id="settings-status-msg" class="settings-status-msg" style="display: none;"></p>
                <button type="submit" class="hero-cta-primary" style="border: none; cursor: pointer;">
                  Save Changes
                </button>
              </form>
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

export function switchDashboardTab(tabId) {
  const panels = ["my-activity-tab", "shop-manager-tab"];
  panels.forEach((id) => {
    const panel = document.getElementById(id);
    if (panel) panel.style.display = id === tabId ? "block" : "none";
  });

  document.querySelectorAll("[data-dashboard-tab]").forEach((btn) => {
    btn.classList.toggle(
      "active",
      btn.getAttribute("data-dashboard-tab") === tabId
    );
  });
}

export function openDashboardView(action) {
  showAuthScreen("auth-dashboard");
  const settingsSection = document.getElementById("account-settings-section");

  if (action === "settings") {
    switchDashboardTab("my-activity-tab");
    if (settingsSection) {
      settingsSection.style.display = "block";
      setTimeout(() => {
        settingsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
    return;
  }

  if (settingsSection) settingsSection.style.display = "none";

  if (action === "orders") {
    switchDashboardTab("my-activity-tab");
    const ordersEl = document.getElementById("my-orders-section");
    if (ordersEl) {
      setTimeout(() => {
        ordersEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
    return;
  }

  switchDashboardTab("my-activity-tab");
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
        <div class="seller-sale-card">
          <div class="seller-sale-top">
            <div class="order-item-info">
              <img src="${img}" alt="${name}" class="order-item-thumb" />
              <div>
                <strong>${name}</strong>
                <div class="order-date">${price} Birr</div>
              </div>
            </div>
            <div class="manage-product-actions">
              <button
                type="button"
                class="cart-btn saved-cart-btn"
                data-id="${escapeHtml(p.id)}"
                data-name="${name}"
                data-price="${price}"
              >
                Add to Cart
              </button>
              <button
                type="button"
                class="product-delete-btn"
                data-remove-saved-id="${escapeHtml(p.id)}"
              >
                Remove
              </button>
            </div>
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

function renderManageProductsList(products) {
  const productsContainer = document.getElementById("seller-products-container");
  if (!productsContainer) return;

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
      const id = escapeHtml(p.id);
      const name = escapeHtml(p.name);
      const img = escapeHtml(normalizeOrderImage(p.image_url));
      const price = formatMoney(p.price);
      const category = escapeHtml(p.category || "");
      const desc = escapeHtml(p.description || "");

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
              >
                Edit
              </button>
              <button
                type="button"
                class="product-delete-btn"
                data-delete-product-id="${id}"
              >
                Delete
              </button>
            </div>
          </div>
          <form class="product-inline-edit-form" data-edit-form-id="${id}" style="display: none;">
            <input type="text" class="edit-prod-name" value="${name}" placeholder="Product Name" required />
            <input type="number" class="edit-prod-price" value="${price}" min="0" step="any" placeholder="Price" required />
            <input type="text" class="edit-prod-desc" value="${desc}" placeholder="Description" />
            <div class="manage-product-actions">
              <button type="submit" class="ship-toggle-btn shipped">Save</button>
              <button type="button" class="product-delete-btn" data-cancel-edit-id="${id}">Cancel</button>
            </div>
          </form>
        </div>
      `;
    })
    .join("");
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
  const settingsNameInput = document.getElementById("settings-full-name");
  const settingsSellerCheckbox = document.getElementById("settings-is-seller");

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

    const initial = (fullName[0] || user.email?.[0] || "G").toUpperCase();
    if (avatarInitialEl) avatarInitialEl.innerText = initial;

    if (displayNameEl) {
      displayNameEl.innerText = fullName
        ? `Welcome back, ${fullName}`
        : "Welcome back!";
    }
    if (displayEmailEl) {
      displayEmailEl.innerText = user.email || "";
    }
    if (roleBadgeEl) {
      roleBadgeEl.innerText = isSeller ? "Craftswoman / Seller" : "Buyer";
    }

    if (settingsNameInput) settingsNameInput.value = fullName;
    if (settingsSellerCheckbox) settingsSellerCheckbox.checked = isSeller;

    if (sellerTabBtn) {
      sellerTabBtn.style.display = isSeller ? "inline-flex" : "none";
    }

    if (isSeller) {
      await Promise.all([
        loadUserOrders(user.id),
        loadSavedItems(user.id),
        loadSellerConsole(user.id),
      ]);
    } else {
      switchDashboardTab("my-activity-tab");
      await Promise.all([loadUserOrders(user.id), loadSavedItems(user.id)]);
    }
  } else {
    if (displayNameEl) displayNameEl.innerText = "Welcome back!";
    if (displayEmailEl) displayEmailEl.innerText = "";
    if (roleBadgeEl) roleBadgeEl.innerText = "Buyer";
    if (sellerTabBtn) sellerTabBtn.style.display = "none";
    switchDashboardTab("my-activity-tab");
    const banner = document.getElementById("order-success-banner");
    if (banner) banner.style.display = "none";
    await Promise.all([
      loadUserOrders(null),
      loadSavedItems(null),
      loadSellerConsole(null),
    ]);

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
  document.addEventListener("click", async (e) => {
    const tabBtn = e.target.closest("[data-dashboard-tab]");
    if (tabBtn) {
      const tabId = tabBtn.getAttribute("data-dashboard-tab");
      if (tabId) {
        switchDashboardTab(tabId);
        if (tabId === "shop-manager-tab") {
          loadSellerConsole();
        } else {
          loadUserOrders();
          loadSavedItems();
        }
      }
      return;
    }

    if (e.target.closest("[data-open-settings]")) {
      openDashboardView("settings");
      return;
    }

    if (e.target.closest("#close-settings-btn")) {
      const settingsSection = document.getElementById("account-settings-section");
      if (settingsSection) settingsSection.style.display = "none";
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
      const form = document.querySelector(`[data-edit-form-id="${productId}"]`);
      if (form) {
        form.style.display = form.style.display === "none" ? "flex" : "none";
      }
      return;
    }

    const cancelEditBtn = e.target.closest("[data-cancel-edit-id]");
    if (cancelEditBtn) {
      const productId = cancelEditBtn.getAttribute("data-cancel-edit-id");
      const form = document.querySelector(`[data-edit-form-id="${productId}"]`);
      if (form) form.style.display = "none";
      return;
    }

    const deleteBtn = e.target.closest("[data-delete-product-id]");
    if (deleteBtn) {
      const productId = deleteBtn.getAttribute("data-delete-product-id");
      if (!productId) return;
      if (!confirm("Delete this product listing? This cannot be undone.")) return;

      deleteBtn.disabled = true;
      const { error } = await deleteSellerProduct(productId);
      if (error) {
        alert(`Could not delete product: ${error.message}`);
        deleteBtn.disabled = false;
        return;
      }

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
    }
  });

  document.addEventListener("submit", async (e) => {
    const editForm = e.target.closest(".product-inline-edit-form");
    if (editForm) {
      e.preventDefault();
      const productId = editForm.getAttribute("data-edit-form-id");
      const name = editForm.querySelector(".edit-prod-name")?.value.trim() || "";
      const price = Number(editForm.querySelector(".edit-prod-price")?.value);
      const description =
        editForm.querySelector(".edit-prod-desc")?.value.trim() || "";

      if (!name || !Number.isFinite(price) || price < 0) {
        alert("Please provide a valid name and price.");
        return;
      }

      const { error } = await updateSellerProduct(productId, {
        name,
        price,
        description,
      });

      if (error) {
        alert(`Failed to update product: ${error.message}`);
        return;
      }

      await Promise.all([loadSellerConsole(), loadProductCatalog()]);
      return;
    }

    if (e.target?.id === "account-settings-form") {
      e.preventDefault();
      const session = getCurrentSession();
      if (!session?.user || !supabase) return;

      const fullName =
        document.getElementById("settings-full-name")?.value.trim() || "";
      const isSeller = Boolean(
        document.getElementById("settings-is-seller")?.checked
      );
      const statusMsg = document.getElementById("settings-status-msg");

      const { error: authErr } = await supabase.auth.updateUser({
        data: { full_name: fullName, is_seller: isSeller },
      });

      const { error: profErr } = await supabase.from("profiles").upsert(
        {
          id: session.user.id,
          email: session.user.email,
          full_name: fullName,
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
          statusMsg.innerText = "Account settings saved!";
          statusMsg.style.color = "#064E3B";
        }
        statusMsg.style.display = "block";
      }

      const { data: refreshed } = await supabase.auth.getSession();
      if (refreshed?.session) {
        setCurrentSession(refreshed.session);
        await updateProfileUI(refreshed.session);
      }
    }
  });

  window.showAuthScreen = showAuthScreen;
  window.handleSignup = handleSignup;
  window.handleLogin = handleLogin;
  window.handleLogout = handleLogout;
}
