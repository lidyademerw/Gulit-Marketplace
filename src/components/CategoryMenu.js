export function CategoryMenu() {
  return `
    <li class="has-submenu">
      <!-- Trigger: Only opens the menu -->
      <a href="#" class="nav-item" id="cultural-trigger">
        <i class="fas fa-palette"></i> cultural materials
        <i class="fas fa-chevron-down"></i>
      </a>

      <!-- Submenu: Contains the actual links -->
      <div class="submenu" id="cultural-menu">
        <a href="#mesob" class="sub-item" data-page="mesob-page">ሙሶብ (Mesob)</a>
        <a href="#shkla" class="sub-item" data-page="shkla-page">ሸክላ (Shkla)</a>
      </div>
    </li>
  `;
}

export function initCategoryMenu() {
  const trigger = document.getElementById("cultural-trigger");
  const menu = document.getElementById("cultural-menu");

  if (!trigger || !menu) return;

  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    menu.classList.toggle("open");
  });

  window.addEventListener("click", () => {
    menu.classList.remove("open");
  });
}

export function closeCategoryMenu() {
  document.getElementById("cultural-menu")?.classList.remove("open");
}
