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
const toggleGalleryMotion = document.getElementById('toggleGalleryMotion');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const canHover = window.matchMedia('(any-hover: hover)');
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

let scrollPaused = false;
let galleryVisible = false;
let touchingGallery = false;
let resumeAfter = 0;
let previousFrame;
let fractionalScroll = 0;

function renderCard(index, copy = false) {
  const item = portfolioData[index];
  return `
    <button type="button" class="gallery-item" data-index="${index}" ${copy ? 'tabindex="-1" aria-hidden="true"' : ''}>
      <img src="${item.thumbnail}" alt="" loading="lazy" decoding="async" draggable="false">
      <span class="gallery-item-caption">
        <span>${item.tag}</span>
        <strong>${item.name}</strong>
      </span>
    </button>
  `;
}

function updateGallery() {
  const seen = new Set();
  visibleIndices = [];
  portfolioData.forEach((item, index) => {
    if ((activeFilter !== 'all' && item.category !== activeFilter) || seen.has(item.image)) return;
    seen.add(item.image);
    visibleIndices.push(index);
  });

  const carousel = !expanded;
  const shouldLoop = carousel && !reducedMotion.matches && visibleIndices.length > 3;
  const cards = visibleIndices.map(index => renderCard(index)).join('');
  const copies = shouldLoop ? visibleIndices.map(index => renderCard(index, true)).join('') : '';
  grid.classList.toggle('is-carousel', carousel);
  grid.innerHTML = cards + copies;
  grid.scrollLeft = 0;
  fractionalScroll = 0;
  showAllWorks.hidden = expanded;
  showAllWorks.setAttribute('aria-expanded', String(expanded));
  toggleGalleryMotion.hidden = !shouldLoop;
}

function scrollGallery(time) {
  requestAnimationFrame(scrollGallery);
  const elapsed = Math.min(time - (previousFrame ?? time), 50);
  previousFrame = time;

  if (!galleryVisible || toggleGalleryMotion.hidden || scrollPaused || touchingGallery ||
      time < resumeAfter || (canHover.matches && grid.matches(':hover')) ||
      grid.querySelector(':focus-visible') || lightbox.classList.contains('open')) return;

  const firstCopy = grid.children[visibleIndices.length];
  const loopWidth = firstCopy.offsetLeft - grid.firstElementChild.offsetLeft;
  if (loopWidth <= 0) return;

  fractionalScroll += elapsed * 0.045;
  const pixels = Math.floor(fractionalScroll);
  if (pixels === 0) return;
  fractionalScroll -= pixels;
  grid.scrollLeft = (grid.scrollLeft + pixels) % loopWidth;
}

function waitForSwipe() {
  if (!touchingGallery) return;
  touchingGallery = false;
  resumeAfter = performance.now() + 2200;
}

grid.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse') touchingGallery = true;
});
window.addEventListener('pointerup', waitForSwipe);
window.addEventListener('pointercancel', waitForSwipe);

const galleryObserver = new IntersectionObserver(([entry]) => {
  galleryVisible = entry.isIntersecting;
});
galleryObserver.observe(grid);

toggleGalleryMotion.addEventListener('click', () => {
  scrollPaused = !scrollPaused;
  toggleGalleryMotion.textContent = scrollPaused ? 'Resume scroll' : 'Pause scroll';
});

grid.addEventListener('click', event => {
  const card = event.target.closest('.gallery-item');
  if (card) openLightbox(Number(card.dataset.index), card);
});

function showAtPos(pos) {
  currentPos = pos;
  const item = portfolioData[visibleIndices[currentPos]];
  lightboxImg.src = item.image;
  lightboxImg.alt = item.name;
  lightboxTag.textContent = item.tag;
  lightboxName.textContent = item.name;
}

function openLightbox(index, card) {
  const position = visibleIndices.indexOf(index);
  if (position === -1) return;
  showAtPos(position);
  if (card.getAttribute('aria-hidden') === 'true') {
    const firstCopy = grid.children[visibleIndices.length];
    grid.scrollLeft -= firstCopy.offsetLeft - grid.firstElementChild.offsetLeft;
  }
  previousFocus = grid.children[position];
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

function selectFilter(category) {
  activeFilter = category;
  filterBtns.forEach(filter => {
    const selected = filter.dataset.filter === category;
    filter.classList.toggle('active', selected);
    filter.setAttribute('aria-pressed', String(selected));
  });
  updateGallery();
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => selectFilter(btn.dataset.filter));
});

showAllWorks.addEventListener('click', () => {
  expanded = true;
  selectFilter('all');
  grid.firstElementChild?.focus();
});

reducedMotion.addEventListener('change', updateGallery);

updateGallery();
requestAnimationFrame(scrollGallery);
