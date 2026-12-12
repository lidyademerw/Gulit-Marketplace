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
import { CartSidebar, initCart, showToast } from "./components/CartSidebar.js";
import { Modals, initModals } from "./components/Modals.js";
import { initNavigation, showPage } from "./utils/navigation.js";
import { supabase, isSupabaseConfigured } from "./lib/supabaseClient.js";
import { setCurrentSession } from "./lib/authState.js";

function isGoogleAuthUser(user) {
  if (!user) return false;
  if (user.app_metadata?.provider === "google") return true;
  if (
    Array.isArray(user.identities) &&
    user.identities.some((identity) => identity?.provider === "google")
  ) {
    return true;
  }
  return false;
}

async function ensureGoogleProfileRecord(session) {
  if (!supabase || !session?.user || !isGoogleAuthUser(session.user)) return;

  const user = session.user;
  const { data: existingProfile, error: lookupError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (lookupError) {
    console.warn("Could not check user profile:", lookupError.message);
    return;
  }

  if (!existingProfile) {
    const meta = user.user_metadata || {};
    const fullName = (
      meta.full_name ||
      meta.name ||
      user.email?.split("@")[0] ||
      "Gulit Member"
    ).trim();
    const avatarUrl = meta.avatar_url || meta.picture || "";

    const { error: insertError } = await supabase.from("profiles").insert([
      {
        id: user.id,
        email: user.email || "",
        full_name: fullName,
        avatar_url: avatarUrl,
        is_seller: false,
        role: "buyer",
      },
    ]);

    if (insertError) {
      console.warn(
        "Could not create Google user profile:",
        insertError.message
      );
    }
  }
}

async function syncAuthState(session, event = "") {
  const isAuthenticated = Boolean(session?.user);
  setCurrentSession(session);
  refreshNavbarVisibility(isAuthenticated);

  if (isAuthenticated) {
    await ensureGoogleProfileRecord(session);
  }

  updateNavbarAuth(session);
  await updateProfileUI(session);

  if (isAuthenticated && isGoogleAuthUser(session.user)) {
    const pendingGoogleOAuth =
      sessionStorage.getItem("gulit_oauth_provider") === "google";
    const isOAuthReturn =
      pendingGoogleOAuth ||
      (event === "SIGNED_IN" &&
        (window.location.search.includes("code=") ||
          window.location.hash.includes("access_token=")));

    if (isOAuthReturn) {
      sessionStorage.removeItem("gulit_oauth_provider");
      await showPage("home-section");
      showToast("Logged in with Google successfully! 🇪🇹");
    }
  }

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

  supabase.auth.onAuthStateChange((event, session) => {
    syncAuthState(session, event);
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
