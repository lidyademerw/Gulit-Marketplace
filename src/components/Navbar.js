import { CategoryMenu, initCategoryMenu } from "./CategoryMenu.js";
import { handleLogout, showAuthScreen } from "./ProfilePage.js";

export function Navbar() {
  return `
    <nav class="navbar">
      <ul class="nav-links">
        <li>
          <a href="#" class="nav-item" data-page="home-section">
            <i class="fas fa-home"></i> home
          </a>
        </li>
        <li>
          <a href="#" class="nav-item" data-page="kemis-page">
            <i class="fas fa-vest"></i>Habesha Dresses
          </a>
        </li>
        ${CategoryMenu()}
        <li>
          <a href="#" class="nav-item" data-page="jewelry-page">
            <i class="fas fa-gem"></i> jewelry
          </a>
        </li>
        <li>
          <a href="#" class="nav-item" data-page="spices-page">
            <i class="fas fa-leaf"></i>Spices
          </a>
        </li>
        <li>
          <a href="#" class="nav-item" data-page="info-page">
            <i class="fas fa-info-circle"></i> Info
          </a>
        </li>
        <li>
          <a href="#" id="nav-auth-btn" class="nav-item" data-page="profile-page">
            <i class="fas fa-sign-in-alt"></i> Login
          </a>
        </li>
      </ul>

      <div class="search-container">
        <input type="text" placeholder="Search..." id="search-input" />
        <button id="search-btn"><i class="fas fa-search"></i></button>
      </div>
    </nav>
  `;
}

export function updateNavbarAuth(session) {
  const authBtn = document.getElementById("nav-auth-btn");
  if (!authBtn) return;

  if (session?.user) {
    authBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
    authBtn.setAttribute("data-auth-action", "logout");
    authBtn.removeAttribute("data-page");
  } else {
    authBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
    authBtn.removeAttribute("data-auth-action");
    authBtn.setAttribute("data-page", "profile-page");
  }
}

export function initNavbar(onNavigate) {
  initCategoryMenu();

  const authBtn = document.getElementById("nav-auth-btn");
  if (authBtn) {
    authBtn.addEventListener("click", async (e) => {
      if (authBtn.getAttribute("data-auth-action") === "logout") {
        e.preventDefault();
        e.stopPropagation();
        await handleLogout();
        return;
      }
      showAuthScreen("auth-login");
    });
  }

  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");

  const filterProducts = () => {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const cards = document.querySelectorAll(".product-card");
    cards.forEach((card) => {
      const label =
        card.querySelector(".product-label")?.textContent.toLowerCase() || "";
      card.style.display = !query || label.includes(query) ? "" : "none";
    });
  };

  if (searchInput) {
    searchInput.addEventListener("input", filterProducts);
  }
  if (searchBtn) {
    searchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      filterProducts();
      if (onNavigate && searchInput?.value.trim()) {
        onNavigate("kemis-page");
      }
    });
  }
}
