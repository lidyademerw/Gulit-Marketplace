export function MobileNav() {
  return `
    <div class="mobile-bottom-nav">
      <!-- Button 1: Home -->
      <button class="mobile-nav-btn" data-page="home-section">
        <span class="nav-icon">🏠</span>
        <span class="nav-text">home</span>
      </button>

      <!-- Button 2: Plus (+) -->
      <button class="mobile-nav-btn" data-page="upload-page">
        <span class="nav-icon plus-icon">+</span>
      </button>

      <!-- Button 3: You -->
      <button class="mobile-nav-btn" data-page="profile-page">
        <span class="nav-icon">👤</span>
        <span class="nav-text">you</span>
      </button>
    </div>
  `;
}
