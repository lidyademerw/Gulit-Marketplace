import { closeCategoryMenu } from "../components/CategoryMenu.js";
import { refreshNavbarVisibility } from "../components/Navbar.js";
import {
  getSectionByHash,
  getSectionByPageId,
  loadCategoryProducts,
  loadProductCatalog,
} from "../components/ProductCatalog.js";
import {
  loadSavedItems,
  loadSellerConsole,
  loadUserOrders,
  setActiveDashboardTab,
  showAuthNotice,
  showAuthScreen,
} from "../components/ProfilePage.js";
import { isLoggedIn, setCurrentSession } from "../lib/authState.js";
import { supabase } from "../lib/supabaseClient.js";

async function checkAuthenticated() {
  if (isLoggedIn()) return true;
  if (!supabase) return false;

  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) {
    setCurrentSession(data.session);
    return true;
  }
  return false;
}

function updateUrlHash(targetId) {
  const categorySection = getSectionByPageId(targetId);
  let hash = "";

  if (categorySection) {
    hash = `#${categorySection.hash}`;
  } else if (targetId === "home-section") {
    hash = "#home";
  } else if (targetId === "info-page") {
    hash = "#info";
  }

  if (hash && window.location.hash !== hash) {
    window.history.replaceState(null, "", `/${hash}`);
  }
}

export async function showPage(targetId, options = {}) {
  const authenticated = await checkAuthenticated();
  refreshNavbarVisibility(authenticated);

  let resolvedTarget = targetId;
  let requestedAuthScreen = options.authScreen || null;

  if (resolvedTarget === "login" || resolvedTarget === "auth-login") {
    resolvedTarget = "profile-page";
    requestedAuthScreen = "auth-login";
  } else if (resolvedTarget === "signup" || resolvedTarget === "auth-signup") {
    resolvedTarget = "profile-page";
    requestedAuthScreen = "auth-signup";
  }

  const isAuthDestination = resolvedTarget === "profile-page";

  if (!authenticated && !isAuthDestination) {
    const blockedTarget = resolvedTarget;
    resolvedTarget = "profile-page";
    requestedAuthScreen = "auth-login";
    showAuthNotice(
      blockedTarget === "upload-page"
        ? "Please login to upload products"
        : "Please sign in to explore Gulit Marketplace"
    );
  }

  const market = document.getElementById("market-view");
  const upload = document.getElementById("upload-page");
  const profile = document.getElementById("profile-page");

  if (resolvedTarget === "upload-page" || resolvedTarget === "profile-page") {
    if (market) market.style.display = authenticated ? "none" : "block";
    if (upload)
      upload.style.display = resolvedTarget === "upload-page" ? "block" : "none";
    if (profile)
      profile.style.display =
        resolvedTarget === "profile-page" ? "block" : "none";

    if (resolvedTarget === "profile-page" && authenticated) {
      document.body.classList.remove("auth-blur-active");
      if (options.tab) {
        setActiveDashboardTab(options.tab);
      } else {
        loadUserOrders();
        loadSavedItems();
        const sellerTabBtn = document.getElementById("seller-console-tab");
        if (sellerTabBtn && sellerTabBtn.style.display !== "none") {
          loadSellerConsole();
        }
      }
    } else if (resolvedTarget === "profile-page" && !authenticated) {
      if (requestedAuthScreen) {
        showAuthScreen(requestedAuthScreen);
      } else {
        const signupEl = document.getElementById("auth-signup");
        const isSignupVisible = signupEl && signupEl.style.display !== "none";
        showAuthScreen(isSignupVisible ? "auth-signup" : "auth-login");
      }
    } else {
      document.body.classList.remove("auth-blur-active");
    }

    window.scrollTo(0, 0);
    return;
  }

  document.body.classList.remove("auth-blur-active");

  if (market) {
    market.style.display = "block";
    if (upload) upload.style.display = "none";
    if (profile) profile.style.display = "none";

    const searchSection = document.getElementById("search-results-page");
    const sections = market.querySelectorAll(".page-section, .hero");

    if (resolvedTarget === "search-results-page") {
      sections.forEach((s) => {
        s.style.display = s.id === "search-results-page" ? "block" : "none";
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    sections.forEach((s) => {
      s.style.display = s.id === "search-results-page" ? "none" : "block";
    });
    if (searchSection) searchSection.style.display = "none";

    updateUrlHash(resolvedTarget);

    const categorySection = getSectionByPageId(resolvedTarget);
    if (categorySection) {
      await loadCategoryProducts(categorySection.category);
    } else if (resolvedTarget === "home-section") {
      await loadProductCatalog();
    }

    const targetElement = document.getElementById(resolvedTarget);
    if (targetElement) {
      setTimeout(() => {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 50);
    }
  }
}

export function initNavigation() {
  document.addEventListener("click", (e) => {
    const item = e.target.closest("[data-page]");
    if (!item) return;

    if (item.getAttribute("data-auth-action") === "logout") return;

    e.preventDefault();
    const targetId = item.getAttribute("data-page");
    if (targetId) {
      showPage(targetId);
      closeCategoryMenu();
    }
  });

  window.addEventListener("hashchange", () => {
    const section = getSectionByHash(window.location.hash);
    if (section) {
      showPage(section.id);
    }
  });
}
