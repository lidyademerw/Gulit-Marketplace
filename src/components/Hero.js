export function Hero() {
  return `
    <section class="hero" id="home-section">
      <div class="hero-content">
        <div class="hero-text">
          <span class="hero-eyebrow">HANDCRAFTED ETHIOPIAN HERITAGE</span>
          <h1>Welcome to <span class="brand-name">ጉሊት</span></h1>
          <p>
            Bridging the gap for Ethiopian craftswomen. Discover timeless woven
            kemis, artisanal mesob, clay pottery, and heirloom spices.
          </p>
          <div class="hero-actions">
            <a href="#kemis" class="hero-cta-primary" data-page="kemis-page">
              Explore Collection
            </a>
            <a href="#info" class="hero-cta-secondary" data-page="info-page">
              Our Story
            </a>
          </div>
        </div>

        <div class="hero-gallery">
          <div class="hero-image-container primary">
            <img
              src="/images/homepage1.jpg"
              alt="Ethiopian artisan crafting heritage goods"
              class="hero-banner-img"
            />
          </div>
          <div class="hero-image-container secondary">
            <img
              src="/images/home page 2.jpg"
              alt="Ethiopian handmade marketplace collection"
              class="hero-banner-img"
            />
          </div>
        </div>
      </div>
    </section>
  `;
}
