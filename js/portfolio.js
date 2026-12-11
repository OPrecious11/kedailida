const portfolioData = [
  { name: "Jyamelah and Jha'kendr", tag: "Keyframes & Storyboards", category: "keyframe", image: "assets/optimized/new-keyframe2-detail.webp", thumbnail: "assets/optimized/portfolio-psd-gallery-keyframe.webp" },
  { name: "Dailida", tag: "Character Design", category: "character", image: "assets/optimized/characterdesign-06-dailida-detail.webp", thumbnail: "assets/optimized/portfolio-psd-gallery-character.webp" },
  { name: "Jyamelah", tag: "Promotional Art", category: "promotional", image: "assets/optimized/jyamelah-pin-up-detail.webp", thumbnail: "assets/optimized/portfolio-psd-gallery-promo.webp" },
  { name: "Abel", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/abel-illustration-detail.webp", thumbnail: "assets/optimized/abel-illustration-thumb.webp" },
  { name: "M_ralda", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/m-ralda-illustration-detail.webp", thumbnail: "assets/optimized/m-ralda-illustration-thumb.webp" },
  { name: "M_ralda", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/new-keyframe-detail.webp", thumbnail: "assets/optimized/new-keyframe-thumb.webp" },
  { name: "Jyamelah and Jha'kendr", tag: "Promotional", category: "promotional", image: "assets/optimized/new-keyframe2-detail.webp", thumbnail: "assets/optimized/new-keyframe2-thumb.webp" },
  { name: "M_ralda", tag: "Promotional", category: "promotional", image: "assets/optimized/new-keyframe-detail.webp", thumbnail: "assets/optimized/new-keyframe-thumb.webp" },
  { name: "Abel", tag: "Character Design", category: "character", image: "assets/optimized/abel-detailed-detail.webp", thumbnail: "assets/optimized/abel-detailed-thumb.webp" },
  { name: "J'yamelah", tag: "Character Design", category: "character", image: "assets/optimized/j-yamelah-detailed-detail.webp", thumbnail: "assets/optimized/j-yamelah-detailed-thumb.webp" },
  { name: "Devil Hunter", tag: "Character Design", category: "character", image: "assets/optimized/characterdesign-02-detail.webp", thumbnail: "assets/optimized/characterdesign-02-thumb.webp" },
  { name: "Devil Hunter", tag: "Character Design", category: "character", image: "assets/optimized/characterdesign-03-detail.webp", thumbnail: "assets/optimized/characterdesign-03-thumb.webp" },
  { name: "Abel", tag: "Character Design", category: "character", image: "assets/optimized/abel2-0-detail.webp", thumbnail: "assets/optimized/abel2-0-thumb.webp" },
  { name: "M_ralda", tag: "Character Design", category: "character", image: "assets/optimized/characterdesign-08-detail.webp", thumbnail: "assets/optimized/characterdesign-08-thumb.webp" },
  { name: "M_ralda", tag: "Character Design", category: "character", image: "assets/optimized/characterdesign-07-detail.webp", thumbnail: "assets/optimized/characterdesign-07-thumb.webp" },
  { name: "Councilman", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/character-councilman-detail.webp", thumbnail: "assets/optimized/character-councilman-thumb.webp" },
  { name: "Angel", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/angel-ascension-copy-detail.webp", thumbnail: "assets/optimized/angel-ascension-copy-thumb.webp" },
  { name: "Goddess", tag: "Character Design", category: "character", image: "assets/optimized/newcharacter-detail.webp", thumbnail: "assets/optimized/newcharacter-thumb.webp" },
  { name: "Goddess", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/water-goddess-exclusive-detail.webp", thumbnail: "assets/optimized/water-goddess-exclusive-thumb.webp" },
  { name: "Mercenary", tag: "Keyframe & Storyboard", category: "keyframe", image: "assets/optimized/painting-study-25-06-23-copy-detail.webp", thumbnail: "assets/optimized/painting-study-25-06-23-copy-thumb.webp" },
];

const grid = document.getElementById('galleryGrid');
const filterBtns = document.querySelectorAll('.gallery-filter-btn');
const showAllWorks = document.getElementById('showAllWorks');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxTag = document.getElementById('lightboxTag');
const lightboxName = document.getElementById('lightboxName');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
let visibleIndices = [];
let currentPos = 0;
let activeFilter = 'all';
let expanded = false;
let previousFocus;

function renderGrid() {
  grid.innerHTML = portfolioData.map((item, i) => `
    <button type="button" class="gallery-item" data-category="${item.category}" data-index="${i}">
      <img src="${item.thumbnail}" alt="" loading="lazy" decoding="async">
      <span class="gallery-item-caption">
        <span>${item.tag}</span>
        <strong>${item.name}</strong>
      </span>
    </button>
  `).join('');

  document.querySelectorAll('.gallery-item').forEach(el => {
    el.addEventListener('click', () => openLightbox(parseInt(el.dataset.index)));
  });
}

function updateGallery() {
  const seen = new Set();
  visibleIndices = [];
  portfolioData.forEach((item, index) => {
    if ((activeFilter !== 'all' && item.category !== activeFilter) || seen.has(item.image)) return;
    seen.add(item.image);
    if (activeFilter !== 'all' || expanded || visibleIndices.length < 3) visibleIndices.push(index);
  });

  const shown = new Set(visibleIndices);
  [...grid.children].forEach((card, index) => card.classList.toggle('hidden', !shown.has(index)));
  showAllWorks.hidden = activeFilter !== 'all' || expanded;
  showAllWorks.setAttribute('aria-expanded', String(expanded));
}

function showAtPos(pos) {
  currentPos = pos;
  const item = portfolioData[visibleIndices[currentPos]];
  lightboxImg.src = item.image;
  lightboxImg.alt = item.name;
  lightboxTag.textContent = item.tag;
  lightboxName.textContent = item.name;
}

function openLightbox(index) {
  currentPos = visibleIndices.indexOf(index);
  if (currentPos === -1) currentPos = 0;
  showAtPos(currentPos);
  previousFocus = document.activeElement;
  lightbox.classList.add('open');
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  previousFocus?.focus({ preventScroll: true });
}

function nextImage() {
  showAtPos((currentPos + 1) % visibleIndices.length);
}

function prevImage() {
  showAtPos((currentPos - 1 + visibleIndices.length) % visibleIndices.length);
}

lightboxClose.addEventListener('click', closeLightbox);
lightboxNext.addEventListener('click', nextImage);
lightboxPrev.addEventListener('click', prevImage);

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextImage();
  if (e.key === 'ArrowLeft') prevImage();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter;
    filterBtns.forEach(filter => {
      filter.classList.toggle('active', filter === btn);
      filter.setAttribute('aria-pressed', String(filter === btn));
    });
    updateGallery();
  });
});

showAllWorks.addEventListener('click', () => {
  expanded = true;
  updateGallery();
  grid.children[visibleIndices[3]]?.focus();
});

renderGrid();
updateGallery();
