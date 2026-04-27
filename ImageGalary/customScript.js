const gallery = document.querySelector(".gallery");
const searchInput = document.getElementById("searchInput");

const categories = ["nature", "city", "anime", "tech", "food", "travel"];

let allImages = [];
let visibleImages = [];
let currentIndex = 0;

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");

// Generate images
for (let i = 0; i < 30; i++) {
  const img = document.createElement("img");
  const randomCategory =
    categories[Math.floor(Math.random() * categories.length)];

  img.src = `https://source.unsplash.com/400x300/?${randomCategory}&sig=${i}`;
  img.dataset.category = randomCategory;

  img.addEventListener("click", () => {
    visibleImages = getVisibleImages();
    currentIndex = visibleImages.indexOf(img);
    showImage();
    lightbox.style.display = "flex";
  });

  gallery.appendChild(img);
}

allImages = document.querySelectorAll(".gallery img");

function getVisibleImages() {
  return [...allImages].filter((img) => !img.classList.contains("hidden"));
}

function showImage() {
  visibleImages = getVisibleImages();
  if (visibleImages.length > 0) {
    lightboxImg.src = visibleImages[currentIndex].src;
  }
}

function nextImage() {
  visibleImages = getVisibleImages();
  currentIndex = (currentIndex + 1) % visibleImages.length;
  showImage();
}

function prevImage() {
  visibleImages = getVisibleImages();
  currentIndex =
    (currentIndex - 1 + visibleImages.length) % visibleImages.length;
  showImage();
}

function closeLightbox() {
  lightbox.style.display = "none";
}

// Button Filter
function filterImages(category) {
  searchInput.value = ""; // clear search when button used
  allImages.forEach((img) => {
    if (category === "all" || img.dataset.category === category) {
      img.classList.remove("hidden");
    } else {
      img.classList.add("hidden");
    }
  });
}

// 🔥 Search Filter (LIVE)
searchInput.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase();

  allImages.forEach((img) => {
    if (img.dataset.category.toLowerCase().includes(value)) {
      img.classList.remove("hidden");
    } else {
      img.classList.add("hidden");
    }
  });
});

// Keyboard navigation
window.addEventListener("keydown", (e) => {
  if (lightbox.style.display === "flex") {
    if (e.key === "ArrowRight") nextImage();
    if (e.key === "ArrowLeft") prevImage();
    if (e.key === "Escape") closeLightbox();
  }
});
