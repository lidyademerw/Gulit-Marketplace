import { closeCategoryMenu } from "../components/CategoryMenu.js";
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
  let resolvedTarget = targetId;

  if (resolvedTarget === "upload-page") {
    const authenticated = await checkAuthenticated();
    if (!authenticated) {
      resolvedTarget = "profile-page";
      showAuthNotice("Please login to upload products");
      showAuthScreen("auth-login");
    }
  }

  const market = document.getElementById("market-view");
  const upload = document.getElementById("upload-page");
  const profile = document.getElementById("profile-page");

  if (resolvedTarget === "upload-page" || resolvedTarget === "profile-page") {
    if (market) market.style.display = "none";
    if (upload)
      upload.style.display = resolvedTarget === "upload-page" ? "block" : "none";
    if (profile)
      profile.style.display =
        resolvedTarget === "profile-page" ? "block" : "none";
    if (resolvedTarget === "profile-page" && (await checkAuthenticated())) {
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
    }
    window.scrollTo(0, 0);
    return;
  }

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
