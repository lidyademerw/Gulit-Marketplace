import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";
import { loadProductCatalog } from "./ProductCatalog.js";

let selectedCategory = "";
let isUploading = false;

export function UploadPage() {
  return `
    <section id="upload-page" class="page-section" style="display: none">
      <div class="section-container">
        <div class="section-separator">
          <h2 class="section-title">ምርትዎን ይጥቀሱ (Upload Product)</h2>
        </div>

        <div class="upload-container">
        <!-- Photo Area -->
        <div
          class="photo-upload-box"
          onclick="document.getElementById('product-image-input').click()"
        >
          <input
            type="file"
            id="product-image-input"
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
        <form id="upload-form" class="upload-form" novalidate>
          <div class="input-group">
            <label for="upload-name">የምርት ስም (Product Name)</label>
            <input
              type="text"
              id="upload-name"
              placeholder="ለምሳሌ፡ ጥበብ ቀሚስ"
              maxlength="120"
              required
            />
          </div>

          <div class="input-group">
            <label for="upload-price">ዋጋ (Price in Birr)</label>
            <input
              type="number"
              id="upload-price"
              placeholder="0.00"
              min="0"
              step="any"
              required
            />
          </div>

          <div class="input-group">
            <label for="upload-description">መግለጫ (Description)</label>
            <textarea
              id="upload-description"
              rows="3"
              maxlength="1000"
              placeholder="ስለ ምርቱ አጭር መግለጫ ይጻፉ (Describe your craft)"
            ></textarea>
          </div>

          <label>አይነት ይምረጡ (Category)</label>
          <div class="category-grid-picker" id="upload-category">
            <div class="cat-option" data-value="kemis">👗<br />ቀሚስ</div>
            <div class="cat-option" data-value="mesob">🧺<br />ሙሶብ</div>
            <div class="cat-option" data-value="shkla">🏺<br />ሸክላ</div>
            <div class="cat-option" data-value="jewelry">💍<br />ጌጣጌጥ</div>
            <div class="cat-option" data-value="spices">🌶️<br />ቅመም</div>
          </div>

          <p
            id="upload-error-msg"
            class="auth-error-text"
            style="display: none; color: #ce3a3a; font-weight: 600; margin-bottom: 10px"
          ></p>
          <p
            id="upload-success-msg"
            style="
              display: none;
              background: #e9f7ef;
              color: #1e7e34;
              padding: 12px 14px;
              border-radius: 10px;
              font-weight: 600;
              margin-bottom: 12px;
              text-align: center;
            "
          ></p>

          <button type="submit" id="post-item-btn" class="main-post-btn">
            ይለጥፉ (Post Item)
          </button>
        </form>
        </div>
      </div>
    </section>
  `;
}

function setFeedback(errorMsg, successMsg) {
  const errorLine = document.getElementById("upload-error-msg");
  const successLine = document.getElementById("upload-success-msg");

  if (errorLine) {
    errorLine.innerText = errorMsg || "";
    errorLine.style.display = errorMsg ? "block" : "none";
  }
  if (successLine) {
    successLine.innerText = successMsg || "";
    successLine.style.display = successMsg ? "block" : "none";
  }
}

function resetUploadForm() {
  const nameInput = document.getElementById("upload-name");
  const priceInput = document.getElementById("upload-price");
  const descInput = document.getElementById("upload-description");
  const photoInput = document.getElementById("product-image-input");
  const photoPreview = document.getElementById("photo-preview");
  const uploadPlaceholder = document.getElementById("upload-placeholder");

  if (nameInput) nameInput.value = "";
  if (priceInput) priceInput.value = "";
  if (descInput) descInput.value = "";
  if (photoInput) photoInput.value = "";
  if (photoPreview) {
    photoPreview.src = "";
    photoPreview.style.display = "none";
  }
  if (uploadPlaceholder) uploadPlaceholder.style.display = "block";

  document
    .querySelectorAll(".cat-option")
    .forEach((opt) => opt.classList.remove("selected"));
  selectedCategory = "";
}

const ALLOWED_CATEGORIES = new Set(["kemis", "mesob", "shkla", "jewelry", "spices"]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function handleProductUpload(e) {
  if (e) e.preventDefault();
  if (isUploading) return;

  const photoInput = document.getElementById("product-image-input");
  const nameInput = document.getElementById("upload-name");
  const priceInput = document.getElementById("upload-price");
  const descInput = document.getElementById("upload-description");
  const postBtn = document.getElementById("post-item-btn");

  const file = photoInput?.files?.[0];
  const name = nameInput?.value.trim() || "";
  const rawPrice = priceInput?.value.trim() || "";
  const numericPrice = Number(rawPrice);
  const description = descInput?.value.trim() || "";

  setFeedback("", "");

  if (!file) {
    setFeedback("⚠️ Please select a product photo to upload.", "");
    return;
  }

  if (!file.type || !file.type.startsWith("image/")) {
    setFeedback("⚠️ Only image files (JPG, PNG, WebP) are allowed.", "");
    return;
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    setFeedback("⚠️ Image size must be 5 MB or less.", "");
    return;
  }

  if (!name) {
    setFeedback("⚠️ Product name cannot be empty.", "");
    nameInput?.focus();
    return;
  }

  if (name.length < 2 || name.length > 120) {
    setFeedback("⚠️ Product name must be between 2 and 120 characters.", "");
    nameInput?.focus();
    return;
  }

  if (!rawPrice || !Number.isFinite(numericPrice)) {
    setFeedback("⚠️ Please enter a valid numeric price.", "");
    priceInput?.focus();
    return;
  }

  if (numericPrice < 0) {
    setFeedback("⚠️ Price cannot be negative.", "");
    priceInput?.focus();
    return;
  }

  if (numericPrice > 10_000_000) {
    setFeedback("⚠️ Price exceeds the allowed limit.", "");
    priceInput?.focus();
    return;
  }

  if (description.length > 1000) {
    setFeedback("⚠️ Description must be 1000 characters or less.", "");
    descInput?.focus();
    return;
  }

  if (!selectedCategory || !ALLOWED_CATEGORIES.has(selectedCategory)) {
    setFeedback("⚠️ Please select a valid product category.", "");
    return;
  }

  if (!isSupabaseConfigured || !supabase) {
    setFeedback("Supabase is not configured. Check your .env file.", "");
    return;
  }

  const { data: userData } = await supabase.auth.getUser();
  const sellerId = userData?.user?.id || null;
  if (!sellerId) {
    setFeedback("⚠️ Please sign in before uploading products.", "");
    return;
  }

  const originalBtnText = postBtn?.innerText || "ይለጥፉ (Post Item)";
  isUploading = true;
  if (postBtn) {
    postBtn.disabled = true;
    postBtn.innerText = "Uploading...";
    postBtn.style.opacity = "0.7";
    postBtn.style.cursor = "not-allowed";
  }

  try {
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueFileName = `${Date.now()}-${sanitizedName}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(uniqueFileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setFeedback(`Image upload failed: ${uploadError.message}`, "");
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(uniqueFileName);

    const imageUrl = publicUrlData?.publicUrl;
    if (!imageUrl) {
      setFeedback("Could not retrieve public URL for uploaded image.", "");
      return;
    }

    const { error: insertError } = await supabase.from("products").insert([
      {
        seller_id: sellerId,
        name,
        price: numericPrice,
        category: selectedCategory,
        image_url: imageUrl,
        description,
      },
    ]);

    if (insertError) {
      setFeedback(`Failed to save product: ${insertError.message}`, "");
      return;
    }

    resetUploadForm();
    setFeedback(
      "",
      "✅ Success! ምርትዎ በተሳካ ሁኔታ ተለጥፏል! (Your product has been posted.)"
    );

    await loadProductCatalog();
  } catch (err) {
    console.error("Unexpected upload error:", err);
    setFeedback("An unexpected error occurred while uploading.", "");
  } finally {
    isUploading = false;
    if (postBtn) {
      postBtn.disabled = false;
      postBtn.innerText = originalBtnText;
      postBtn.style.opacity = "1";
      postBtn.style.cursor = "pointer";
    }
  }
}

export function initUploadPage() {
  const photoInput = document.getElementById("product-image-input");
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

  const uploadForm = document.getElementById("upload-form");
  if (uploadForm) {
    uploadForm.addEventListener("submit", handleProductUpload);
  }
}
