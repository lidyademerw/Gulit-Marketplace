export function InfoSection() {
  return `
    <section id="info-page" class="page-section">
      <div class="section-container">
        <div class="section-separator about-section-header">
          <h2 class="section-title">ስለ እኛ (About Gulit)</h2>
        </div>

        <div class="info-premium-container">
        <!-- 1. HERO BRAND STORY -->
        <div class="info-card-large">
          <div class="info-badge">Our Mission</div>
          <h3>Empowering Ethiopia's Heritage</h3>
          <p>
            ጉሊት (Gulit) is a bridge between the ancient skills of Ethiopian
            craftswomen and the modern global market. Every purchase directly
            supports a family and preserves a piece of history.
          </p>
          <img src="/images/info2.jpg" alt="Artisan" class="info-story-img" />
        </div>

        <!-- 2. QUICK LINKS GRID -->
        <div class="info-grid">
          <div class="info-card-small">
            <div
              style="
                background: #fff9f0;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 15px;
              "
            >
              <span class="info-icon">🚚</span>
            </div>
            <h4>Fast Delivery</h4>
            <p>We ship nationwide in Ethiopia and globally via DHL.</p>
          </div>

          <div class="info-card-small">
            <div
              style="
                background: #f0f7ff;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 15px;
              "
            >
              <span class="info-icon">🛡️</span>
            </div>
            <h4>Safe Payment</h4>
            <p>Secure transactions via Chapa, Telebirr, and CBE.</p>
          </div>
        </div>

        <!-- 3. ACCORDION FAQ -->
        <div class="faq-section">
          <h3>Common Questions</h3>
          <details class="faq-item">
            <summary>How do I contact the artisan?</summary>
            <p>
              Once you click "Add to Cart," you can connect directly via our
              Telegram support for custom orders.
            </p>
          </details>
          <details class="faq-item">
            <summary>Is international shipping available?</summary>
            <p>
              Yes! We use DHL for international orders. Shipping costs are
              calculated at checkout.
            </p>
          </details>
        </div>

        <!-- 4. CONTACT BUTTONS -->
        <div class="info-contact-bar">
          <a href="tel:+251900000000" class="contact-pill"
            ><i class="fas fa-phone"></i> Call Us</a
          >
          <a href="https://t.me/Gulit_Support" class="contact-pill telegram"
            ><i class="fab fa-telegram"></i> Telegram</a
          >
        </div>
        </div>
      </div>
    </section>
  `;
}
