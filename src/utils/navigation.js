import { closeCategoryMenu } from "../components/CategoryMenu.js";
import {
  loadSellerConsole,
  loadUserOrders,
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

export async function showPage(targetId) {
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
      loadUserOrders();
      const tabsEl = document.getElementById("dashboard-tabs");
      if (tabsEl && tabsEl.style.display !== "none") {
        loadSellerConsole();
      }
    }
    window.scrollTo(0, 0);
    return;
  }

  if (market) {
    market.style.display = "block";
    if (upload) upload.style.display = "none";
    if (profile) profile.style.display = "none";

    const sections = market.querySelectorAll(".page-section, .hero");
    sections.forEach((s) => (s.style.display = "block"));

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
}
