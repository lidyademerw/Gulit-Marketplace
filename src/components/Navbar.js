import { CategoryMenu, initCategoryMenu } from "./CategoryMenu.js";
import {
  handleLogout,
  openDashboardView,
  showAuthScreen,
} from "./ProfilePage.js";
import {
  normalizeImageUrl,
  renderSearchResults,
} from "./ProductCatalog.js";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";

export function Navbar() {
  return `
    <nav class="navbar">
      <a
        href="#home"
        id="nav-brand-logo"
        class="nav-brand-logo"
        data-page="home-section"
      >
        <span class="brand-amharic">ጉሊት</span>
        <span class="brand-latin">Gulit</span>
      </a>

      <ul id="nav-links-list" class="nav-links">
        <li>
          <a href="#home" class="nav-item" data-page="home-section">
            <i class="fas fa-home"></i> home
          </a>
        </li>
        <li>
          <a href="#kemis" class="nav-item" data-page="kemis-page">
            <i class="fas fa-vest"></i>Habesha Dresses
          </a>
        </li>
        ${CategoryMenu()}
        <li>
          <a href="#jewelry" class="nav-item" data-page="jewelry-page">
            <i class="fas fa-gem"></i> jewelry
          </a>
        </li>
        <li>
          <a href="#spices" class="nav-item" data-page="spices-page">
            <i class="fas fa-leaf"></i>Spices
          </a>
        </li>
        <li>
          <a href="#info" class="nav-item" data-page="info-page">
            <i class="fas fa-info-circle"></i> Info
          </a>
        </li>
      </ul>

      <div class="navbar-actions">
        <div id="nav-search-container" class="search-container">
          <input
            type="text"
            placeholder="Search crafts..."
            id="search-input"
            autocomplete="off"
          />
          <button type="button" id="search-btn" aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
          <div
            id="search-suggestions"
            class="search-suggestions"
            style="display: none"
          ></div>
        </div>

        <div class="nav-user-wrapper" id="nav-user-wrapper">
          <a
            href="#"
            id="nav-signin-btn"
            class="nav-signin-btn"
            data-page="profile-page"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
            </svg>
            <span>Sign In</span>
          </a>

          <div id="nav-avatar-container" class="nav-avatar-container" style="display: none">
            <button
              type="button"
              id="nav-avatar-btn"
              class="nav-avatar-pill"
              aria-label="Open user menu"
              aria-expanded="false"
            >
              <span id="nav-avatar-circle" class="nav-avatar-btn">
                <span id="nav-avatar-initial">G</span>
              </span>
              <span id="nav-user-name" class="nav-user-name">Gulit Member</span>
            </button>

            <div id="user-dropdown-menu" class="user-dropdown-menu" style="display: none">
              <div class="user-dropdown-header">
                <strong id="dropdown-user-name">Gulit Member</strong>
                <span id="dropdown-user-role">Gulit Community</span>
              </div>
              <button type="button" class="user-dropdown-item" data-avatar-action="dashboard">
                Dashboard
              </button>
              <button type="button" class="user-dropdown-item" data-avatar-action="orders">
                My Orders
              </button>
              <button type="button" class="user-dropdown-item" data-avatar-action="settings">
                Settings
              </button>
              <div class="user-dropdown-divider"></div>
              <button type="button" class="user-dropdown-item logout" data-avatar-action="logout">
                Logout
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          id="nav-cart-btn"
          class="nav-cart-btn"
          onclick="toggleCart()"
          aria-label="Open shopping bag"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 7h12l1 13H5L6 7z" />
            <path d="M9 7V5a3 3 0 0 1 6 0v2" />
          </svg>
          <span id="nav-cart-count" class="nav-cart-count">0</span>
        </button>
      </div>
    </nav>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function refreshNavbarVisibility(isLoggedIn) {
  const loggedIn = Boolean(isLoggedIn);
  const navbar = document.querySelector(".navbar");
  const navLinks =
    document.getElementById("nav-links-list") ||
    document.querySelector(".navbar .nav-links");
  const searchContainer =
    document.getElementById("nav-search-container") ||
    document.querySelector(".navbar .search-container");
  const cartBtn = document.getElementById("nav-cart-btn");
  const signInBtn = document.getElementById("nav-signin-btn");
  const avatarContainer = document.getElementById("nav-avatar-container");
  const dropdownMenu = document.getElementById("user-dropdown-menu");
  const brandLogo = document.getElementById("nav-brand-logo");
  const mobileBottomNav = document.querySelector(".mobile-bottom-nav");

  if (navbar) {
    navbar.classList.toggle("navbar-guest-mode", !loggedIn);
  }
  if (brandLogo) {
    brandLogo.style.display = "inline-flex";
  }
  if (navLinks) {
    navLinks.style.display = loggedIn ? "flex" : "none";
  }
  if (searchContainer) {
    searchContainer.style.display = loggedIn ? "flex" : "none";
  }
  if (cartBtn) {
    cartBtn.style.display = loggedIn ? "inline-flex" : "none";
  }
  if (signInBtn) {
    signInBtn.style.display = loggedIn ? "none" : "inline-flex";
  }
  if (avatarContainer) {
    avatarContainer.style.display = loggedIn ? "inline-flex" : "none";
  }
  if (!loggedIn && dropdownMenu) {
    dropdownMenu.style.display = "none";
  }
  if (mobileBottomNav) {
    mobileBottomNav.style.display = loggedIn ? "" : "none";
  }
}

export function updateNavbarAuth(
  session,
  profileName = "",
  profileAvatarUrl = ""
) {
  const loggedIn = Boolean(session?.user);
  refreshNavbarVisibility(loggedIn);

  const avatarCircle = document.getElementById("nav-avatar-circle");
  const navUserName = document.getElementById("nav-user-name");
  const dropdownName = document.getElementById("dropdown-user-name");
  const dropdownRole = document.getElementById("dropdown-user-role");
  const dropdownMenu = document.getElementById("user-dropdown-menu");

  if (dropdownMenu) dropdownMenu.style.display = "none";

  if (loggedIn) {
    const fullName = (
      profileName ||
      session.user.user_metadata?.full_name ||
      session.user.user_metadata?.name ||
      session.user.user_metadata?.username ||
      ""
    ).trim();
    const displayName = fullName || "Gulit Member";
    const isSeller = Boolean(session.user.user_metadata?.is_seller);
    const avatarUrl =
      profileAvatarUrl ||
      session.user.user_metadata?.avatar_url ||
      session.user.user_metadata?.picture ||
      "";
    const initial = (displayName[0] || "G").toUpperCase();

    if (avatarCircle) {
      if (avatarUrl) {
        avatarCircle.innerHTML = `<img src="${escapeHtml(avatarUrl)}" alt="Profile" class="nav-avatar-img" referrerpolicy="no-referrer" />`;
      } else {
        avatarCircle.innerHTML = `<span id="nav-avatar-initial">${escapeHtml(initial)}</span>`;
      }
    }
    if (navUserName) navUserName.innerText = displayName;
    if (dropdownName) dropdownName.innerText = displayName;
    if (dropdownRole) {
      dropdownRole.innerText = isSeller ? "Craftswoman / Seller" : "Gulit Member";
    }
  } else {
    if (navUserName) navUserName.innerText = "";
  }
}

export function initNavbar(onNavigate) {
  initCategoryMenu();

  const signInBtn = document.getElementById("nav-signin-btn");
  if (signInBtn) {
    signInBtn.addEventListener("click", () => {
      showAuthScreen("auth-login");
    });
  }

  const avatarBtn = document.getElementById("nav-avatar-btn");
  const dropdownMenu = document.getElementById("user-dropdown-menu");

  const closeAvatarDropdown = () => {
    if (dropdownMenu) dropdownMenu.style.display = "none";
    if (avatarBtn) avatarBtn.setAttribute("aria-expanded", "false");
  };

  if (avatarBtn && dropdownMenu) {
    avatarBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = dropdownMenu.style.display === "flex";
      dropdownMenu.style.display = isOpen ? "none" : "flex";
      avatarBtn.setAttribute("aria-expanded", String(!isOpen));
    });
  }

  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  const suggestionsBox = document.getElementById("search-suggestions");
  let debounceTimer = null;

  const hideSuggestions = () => {
    if (suggestionsBox) {
      suggestionsBox.style.display = "none";
      suggestionsBox.innerHTML = "";
    }
  };

  const clearSearch = async () => {
    if (searchInput) searchInput.value = "";
    hideSuggestions();
    if (onNavigate) {
      await onNavigate("home-section");
    }
  };

  const performSearch = async (rawQuery) => {
    const query = (rawQuery ?? searchInput?.value ?? "").trim();
    hideSuggestions();

    if (!query) {
      await clearSearch();
      return;
    }

    if (onNavigate) {
      await onNavigate("search-results-page");
    }

    const gridEl = document.getElementById("search-results-grid");
    if (gridEl) {
      gridEl.innerHTML =
        '<p style="grid-column: 1 / -1; text-align: center; color: #666; padding: 20px;">Searching...</p>';
    }

    if (!isSupabaseConfigured || !supabase) {
      renderSearchResults(
        query,
        [],
        "Supabase is not configured. Check your .env file."
      );
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .select("id, name, price, category, image_url, description, created_at")
      .ilike("name", `%${query}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Search query failed:", error.message);
      renderSearchResults(query, [], "Unable to search products right now.");
      return;
    }

    renderSearchResults(query, data || [], null);
  };

  const loadSuggestions = async (query) => {
    if (!suggestionsBox || !query || !isSupabaseConfigured || !supabase) {
      hideSuggestions();
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .select("id, name, category, price, image_url")
      .ilike("name", `%${query}%`)
      .limit(5);

    if (error || !data || data.length === 0) {
      hideSuggestions();
      return;
    }

    suggestionsBox.innerHTML = data
      .map((item) => {
        const name = escapeHtml(item.name);
        const img = escapeHtml(normalizeImageUrl(item.image_url));
        const price = escapeHtml(
          Number.isFinite(Number(item.price)) ? Number(item.price) : 0
        );
        return `
          <button
            type="button"
            class="search-suggestion-item"
            data-suggestion-name="${name}"
          >
            <img src="${img}" alt="${name}" class="search-suggestion-thumb" />
            <span class="search-suggestion-name">${name}</span>
            <span class="search-suggestion-price">${price} Birr</span>
          </button>
        `;
      })
      .join("");
    suggestionsBox.style.display = "flex";
  };

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim();
      clearTimeout(debounceTimer);

      if (!query) {
        hideSuggestions();
        return;
      }

      debounceTimer = setTimeout(() => {
        loadSuggestions(query);
      }, 200);
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        performSearch(searchInput.value);
      } else if (e.key === "Escape") {
        hideSuggestions();
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      performSearch(searchInput?.value);
    });
  }

  document.addEventListener("click", async (e) => {
    const avatarActionBtn = e.target.closest("[data-avatar-action]");
    if (avatarActionBtn) {
      const action = avatarActionBtn.getAttribute("data-avatar-action");
      closeAvatarDropdown();

      if (action === "logout") {
        await handleLogout();
        return;
      }

      const targetTab =
        action === "settings"
          ? "settings"
          : action === "orders"
            ? "orders"
            : "activity";

      if (onNavigate) {
        await onNavigate("profile-page", { tab: targetTab });
      } else {
        openDashboardView(action);
      }
      return;
    }

    const suggestionBtn = e.target.closest(".search-suggestion-item");
    if (suggestionBtn) {
      const selectedName =
        suggestionBtn.getAttribute("data-suggestion-name") || "";
      if (searchInput) searchInput.value = selectedName;
      performSearch(selectedName);
      return;
    }

    if (
      e.target.closest("#clear-search-btn") ||
      e.target.closest("#clear-search-header-btn")
    ) {
      clearSearch();
      return;
    }

    if (!e.target.closest(".search-container")) {
      hideSuggestions();
    }

    if (!e.target.closest("#nav-avatar-container")) {
      closeAvatarDropdown();
    }
  });
}
