export function MobileNav() {
  return `
    <div class="mobile-bottom-nav">
      <button class="mobile-nav-btn" data-page="home-section" aria-label="Home">
        <svg class="nav-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9.5 21v-6h5v6" />
        </svg>
        <span class="nav-text">Home</span>
      </button>

      <button class="mobile-nav-btn" data-page="upload-page" aria-label="Sell">
        <svg class="nav-svg-icon plus-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
        <span class="nav-text">Sell</span>
      </button>

      <button class="mobile-nav-btn" onclick="toggleCart()" aria-label="Cart">
        <svg class="nav-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 7h12l1 13H5L6 7z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
        <span class="nav-text">Bag</span>
      </button>

      <button class="mobile-nav-btn" data-page="profile-page" aria-label="Profile">
        <svg class="nav-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
        <span class="nav-text">You</span>
      </button>
    </div>
  `;
}
