(function () {
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.setAttribute('role', 'status');
  loader.innerHTML = `
    <img class="page-loader-video" src="assets/Logo Stamp.png" alt="" aria-hidden="true">
    <span class="page-loader-label">Loading Kedailida</span>
  `;
  document.body.prepend(loader);

  const artwork = loader.querySelector('.page-loader-video');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const startedAt = performance.now();
  const minimumDuration = reducedMotion.matches ? 350 : 1400;
  let navigating = false;
  let hideTimer;
  let safetyTimer;
  let navigationTimer;

  if (!reducedMotion.matches) {
    const animation = new Image();
    animation.className = artwork.className;
    animation.alt = '';
    animation.setAttribute('aria-hidden', 'true');
    animation.fetchPriority = 'high';
    animation.addEventListener('load', () => {
      if (!reducedMotion.matches) artwork.replaceWith(animation);
    }, { once: true });
    reducedMotion.addEventListener('change', (event) => {
      if (event.matches) animation.replaceWith(artwork);
      else if (animation.naturalWidth) artwork.replaceWith(animation);
    });
    animation.src = 'assets/loader.webp';
  }

  function hideLoader() {
    clearTimeout(hideTimer);
    clearTimeout(safetyTimer);
    clearTimeout(navigationTimer);
    loader.classList.remove('loader-show');
    loader.classList.add('loader-hide');
    loader.setAttribute('aria-hidden', 'true');
    navigating = false;
  }

  function showLoader() {
    clearTimeout(hideTimer);
    clearTimeout(safetyTimer);
    loader.classList.add('loader-show');
    loader.classList.remove('loader-hide');
    loader.removeAttribute('aria-hidden');
  }

  function finishLoading() {
    if (navigating) return;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideLoader, Math.max(0, minimumDuration - (performance.now() - startedAt)));
  }

  // Give the destination time to paint, but never let a slow asset trap visitors.
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading, { once: true });
  safetyTimer = setTimeout(hideLoader, 4000);

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') ||
        (link.target && link.target.toLowerCase() !== '_self')) return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;

    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin ||
        !['http:', 'https:'].includes(destination.protocol)) return;
    if (!/\/$|\.html?$/i.test(destination.pathname) &&
        destination.pathname.split('/').pop().includes('.')) return;
    if (destination.pathname === location.pathname &&
        destination.search === location.search && destination.hash) return;

    event.preventDefault();
    if (navigating) return;
    navigating = true;
    showLoader();

    // Let the outgoing overlay paint before starting the next page request.
    navigationTimer = setTimeout(() => location.assign(destination.href), 120);
    safetyTimer = setTimeout(hideLoader, 10000);
  });

  // Browsers may restore a cached page with its outgoing overlay still visible.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) hideLoader();
  });
})();
