import "./styles/style.css";
import { Navbar, initNavbar } from "./components/Navbar.js";
import { Hero } from "./components/Hero.js";
import {
  ProductCatalog,
  loadProductCatalog,
} from "./components/ProductCatalog.js";
import { InfoSection } from "./components/InfoSection.js";
import { ProfilePage, initProfileAuth } from "./components/ProfilePage.js";
import { MobileNav } from "./components/MobileNav.js";
import { UploadPage, initUploadPage } from "./components/UploadPage.js";
import { CartSidebar, initCart } from "./components/CartSidebar.js";
import { Modals, initModals } from "./components/Modals.js";
import { initNavigation, showPage } from "./utils/navigation.js";

function renderApp() {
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
  initUploadPage(showPage);
  initCart();
  initModals();
  loadProductCatalog();
}

document.addEventListener("DOMContentLoaded", renderApp);
