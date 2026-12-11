import { closeCategoryMenu } from "../components/CategoryMenu.js";

export function showPage(targetId) {
  const market = document.getElementById("market-view");
  const upload = document.getElementById("upload-page");
  const profile = document.getElementById("profile-page");

  if (targetId === "upload-page" || targetId === "profile-page") {
    if (market) market.style.display = "none";
    if (upload)
      upload.style.display = targetId === "upload-page" ? "block" : "none";
    if (profile)
      profile.style.display = targetId === "profile-page" ? "block" : "none";
    window.scrollTo(0, 0);
    return;
  }

  if (market) {
    market.style.display = "block";
    if (upload) upload.style.display = "none";
    if (profile) profile.style.display = "none";

    const sections = market.querySelectorAll(".page-section, .hero");
    sections.forEach((s) => (s.style.display = "block"));

    const targetElement = document.getElementById(targetId);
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
  const navItems = document.querySelectorAll("[data-page]");
  navItems.forEach((item) => {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("data-page");
      if (targetId) {
        showPage(targetId);
        closeCategoryMenu();
      }
    });
  });
}
