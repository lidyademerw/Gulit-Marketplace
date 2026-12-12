import "./styles/style.css";
import {
  Navbar,
  initNavbar,
  refreshNavbarVisibility,
  updateNavbarAuth,
} from "./components/Navbar.js";
import { Hero } from "./components/Hero.js";
import {
  ProductCatalog,
  getSectionByHash,
  initProductSaveActions,
  loadProductCatalog,
} from "./components/ProductCatalog.js";
import { InfoSection } from "./components/InfoSection.js";
import {
  ProfilePage,
  initProfileAuth,
  updateProfileUI,
} from "./components/ProfilePage.js";
import { MobileNav } from "./components/MobileNav.js";
import { UploadPage, initUploadPage } from "./components/UploadPage.js";
import { CartSidebar, initCart } from "./components/CartSidebar.js";
import { Modals, initModals } from "./components/Modals.js";
import { initNavigation, showPage } from "./utils/navigation.js";
import { supabase, isSupabaseConfigured } from "./lib/supabaseClient.js";
import { setCurrentSession } from "./lib/authState.js";

async function syncAuthState(session) {
  const isAuthenticated = Boolean(session?.user);
  setCurrentSession(session);
  refreshNavbarVisibility(isAuthenticated);
  updateNavbarAuth(session);
  await updateProfileUI(session);

  if (!isAuthenticated) {
    const profileEl = document.getElementById("profile-page");
    const isProfileVisible =
      profileEl && profileEl.style.display !== "none";
    if (!isProfileVisible) {
      await showPage("profile-page", { authScreen: "auth-login" });
    }
  }
}

async function initAuthListener() {
  if (!isSupabaseConfigured || !supabase) {
    await syncAuthState(null);
    return;
  }

  const { data } = await supabase.auth.getSession();
  await syncAuthState(data?.session || null);

  supabase.auth.onAuthStateChange((_event, session) => {
    syncAuthState(session);
  });
}

async function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = `
    ${Navbar()}
    <div id="market-view">
      ${Hero()}
      ${ProductCatalog()}
      ${InfoSection()}
    </div>
    ${ProfilePage()}
    ${MobileNav()}
    ${UploadPage()}
    ${CartSidebar()}
    ${Modals()}
  `;

  initNavigation();
  initNavbar(showPage);
  initProfileAuth();
  initUploadPage();
  initCart();
  initModals();
  initProductSaveActions();

  await initAuthListener();
  await loadProductCatalog();

  const initialSection = getSectionByHash(window.location.hash);
  if (initialSection) {
    showPage(initialSection.id);
  }
}

document.addEventListener("DOMContentLoaded", renderApp);
