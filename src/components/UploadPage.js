export function UploadPage() {
  return `
    <section id="upload-page" class="page-section" style="display: none">
      <div class="section-separator">
        <h2>ምርትዎን ይጥቀሱ (Upload Product)</h2>
      </div>

      <div class="upload-container">
        <!-- Photo Area -->
        <div
          class="photo-upload-box"
          onclick="document.getElementById('photo-input').click()"
        >
          <input
            type="file"
            id="photo-input"
            accept="image/*"
            capture="environment"
            style="display: none"
          />
          <img id="photo-preview" src="" alt="Preview" style="display: none" />
          <div id="upload-placeholder">
            <span class="camera-icon">📸</span>
            <p>ፎቶ ለማንሳት እዚህ ይጫኑ<br />(Tap to take photo)</p>
          </div>
        </div>

        <!-- Inputs -->
        <div class="upload-form">
          <div class="input-group">
            <label>የምርት ስም (Product Name)</label>
            <input type="text" id="upload-name" placeholder="ለምሳሌ፡ ጥበብ ቀሚስ" />
          </div>

          <div class="input-group">
            <label>ዋጋ (Price in Birr)</label>
            <input type="number" id="upload-price" placeholder="0.00" />
          </div>

          <label>አይነት ይምረጡ (Category)</label>
          <div class="category-grid-picker" id="upload-category">
            <div class="cat-option" data-value="kemis">👗<br />ቀሚስ</div>
            <div class="cat-option" data-value="mesob">🧺<br />ሙሶብ</div>
            <div class="cat-option" data-value="jewelry">💍<br />ጌጣጌጥ</div>
            <div class="cat-option" data-value="spices">🌶️<br />ቅመም</div>
          </div>
          <p
            id="upload-error-msg"
            class="auth-error-text"
            style="color: red; margin-bottom: 10px"
          ></p>
          <button id="post-item-btn" class="main-post-btn">
            ይለጥፉ (Post Item)
          </button>
        </div>
      </div>
    </section>
  `;
}

export function initUploadPage(onNavigate) {
  let selectedCategory = "";

  const photoInput = document.getElementById("photo-input");
  const photoPreview = document.getElementById("photo-preview");
  const uploadPlaceholder = document.getElementById("upload-placeholder");

  if (photoInput && photoPreview && uploadPlaceholder) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        photoPreview.src = e.target?.result || "";
        photoPreview.style.display = "block";
        uploadPlaceholder.style.display = "none";
      };
      reader.readAsDataURL(file);
    });
  }

  document.querySelectorAll(".cat-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      document
        .querySelectorAll(".cat-option")
        .forEach((o) => o.classList.remove("selected"));
      opt.classList.add("selected");
      selectedCategory = opt.getAttribute("data-value") || "";
    });
  });

  const postBtn = document.getElementById("post-item-btn");
  const errorLine = document.getElementById("upload-error-msg");

  if (!postBtn) return;

  postBtn.addEventListener("click", () => {
    const nameInput = document.getElementById("upload-name");
    const priceInput = document.getElementById("upload-price");

    const name = nameInput.value.trim();
    const price = priceInput.value.trim();
    const hasPhoto = (photoInput?.files?.length || 0) > 0;

    if (errorLine) {
      errorLine.style.display = "none";
      errorLine.innerText = "";
    }

    if (!name || !price || !selectedCategory || !hasPhoto) {
      if (errorLine) {
        errorLine.innerText =
          "⚠️ እባክዎ ሁሉንም መረጃዎች በትክክል ያስገቡ (Please fill all fields and add a photo)";
        errorLine.style.display = "block";
      }
      return;
    }

    alert("ምርትዎ በተሳካ ሁኔታ ተለጥፏል! (Success! Your item is posted)");

    nameInput.value = "";
    priceInput.value = "";
    if (photoInput) photoInput.value = "";
    if (photoPreview) photoPreview.style.display = "none";
    if (uploadPlaceholder) uploadPlaceholder.style.display = "block";

    document
      .querySelectorAll(".cat-option")
      .forEach((opt) => opt.classList.remove("selected"));
    selectedCategory = "";

    if (onNavigate) onNavigate("home-section");
  });
}
