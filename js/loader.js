(function () {
  const stamp = 'assets/Logo Stamp.png';
  const animation = 'assets/loader-swirl-transparent.webp';
  const handoffKey = 'kedailida-loader-destination';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.setAttribute('role', 'status');
  loader.innerHTML = `
    <img class="page-loader-video" src="${stamp}" alt="" aria-hidden="true">
    <div class="page-loader-video" aria-hidden="true" style="display:none"></div>
    <span class="page-loader-label">Loading Kedailida</span>
  `;
  document.body.prepend(loader);

  const poster = loader.querySelector('img');
  const artwork = loader.querySelector('div');
  const columns = 8;
  const rows = 11;
  const frameDuration = 20;
  const frames = Array.from({ length: columns * rows }, (_, index) => ({
    backgroundPosition: `${(index % columns) / (columns - 1) * 100}% ${Math.floor(index / columns) / (rows - 1) * 100}%`,
    offset: index / (columns * rows),
    easing: 'steps(1, end)'
  }));
  frames.push({ ...frames[frames.length - 1], offset: 1 });
  artwork.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
  let spriteReady;
  let activeTransition;
  let navigating = false;
  const pageReady = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise(resolve => window.addEventListener('load', resolve, { once: true }));

  function pageAddress(url) {
    return url.origin + url.pathname + url.search;
  }

  function consumeHandoff() {
    try {
      const handoff = JSON.parse(sessionStorage.getItem(handoffKey));
      sessionStorage.removeItem(handoffKey);
      return handoff?.url === pageAddress(location) && Date.now() - handoff.time < 60000;
    } catch {
      return false;
    }
  }

  function setVisible(visible) {
    loader.classList.toggle('loader-show', visible);
    loader.classList.toggle('loader-hide', !visible);
    if (visible) loader.removeAttribute('aria-hidden');
    else loader.setAttribute('aria-hidden', 'true');
  }

  function wait(ms, signal) {
    return new Promise(resolve => {
      if (signal.aborted) return resolve();
      const timer = setTimeout(finish, ms);
      function finish() {
        clearTimeout(timer);
        signal.removeEventListener('abort', finish);
        resolve();
      }
      signal.addEventListener('abort', finish, { once: true });
    });
  }

  function restorePoster() {
    artwork.style.display = 'none';
    poster.style.display = '';
  }

  async function playCycle(signal) {
    if (!spriteReady) {
      const sprite = new Image();
      sprite.src = animation;
      spriteReady = sprite.decode().then(
        () => true,
        () => {
          spriteReady = undefined;
          return false;
        }
      );
    }
    const preparation = new AbortController();
    const cancelPreparation = () => preparation.abort();
    signal.addEventListener('abort', cancelPreparation, { once: true });
    const loaded = await Promise.race([
      spriteReady,
      wait(6000, preparation.signal).then(() => false)
    ]);
    preparation.abort();
    signal.removeEventListener('abort', cancelPreparation);
    if (!loaded || signal.aborted || reducedMotion.matches) return false;

    artwork.style.backgroundImage = `url("${animation}")`;
    artwork.style.display = 'block';
    poster.style.display = 'none';
    const playback = artwork.animate(frames, {
      duration: columns * rows * frameDuration,
      fill: 'forwards'
    });
    const cancel = () => {
      restorePoster();
      playback.cancel();
    };
    const motionChanged = () => {
      if (reducedMotion.matches) cancel();
    };
    signal.addEventListener('abort', cancel, { once: true });
    reducedMotion.addEventListener('change', motionChanged);
    try {
      await playback.finished;
      artwork.style.backgroundPosition = frames[frames.length - 1].backgroundPosition;
      return true;
    } catch {
      return false;
    } finally {
      signal.removeEventListener('abort', cancel);
      reducedMotion.removeEventListener('change', motionChanged);
      playback.cancel();
    }
  }

  async function showUntilReady(readiness, signal, arrivingFromTransition) {
    let ready = false;
    readiness.then(() => { ready = true; });
    if (arrivingFromTransition) {
      // A fast destination can reveal immediately after the outgoing cycle.
      await Promise.race([readiness, wait(350, signal)]);
      if (ready || signal.aborted) return;
    }

    while (!signal.aborted && !reducedMotion.matches) {
      if (!await playCycle(signal) || ready) break;
    }
    if (!signal.aborted) {
      await Promise.all([readiness, reducedMotion.matches ? wait(350, signal) : undefined]);
    }
  }

  async function loadDestination(destination, signal) {
    // Warm the document while the animation plays. Use normal navigation to
    // preserve the browser's history, page scripts and error handling.
    while (!signal.aborted) {
      const request = new AbortController();
      const cancel = () => request.abort();
      signal.addEventListener('abort', cancel, { once: true });
      const timeout = setTimeout(cancel, 15000);
      try {
        const response = await fetch(destination.href, { signal: request.signal });
        await response.arrayBuffer();
        return;
      } catch {
        // Retry temporary connection failures until the visitor cancels.
      } finally {
        clearTimeout(timeout);
        signal.removeEventListener('abort', cancel);
      }
      await wait(900, signal);
    }
  }

  function stopTransition() {
    activeTransition?.abort();
    restorePoster();
    setVisible(false);
    navigating = false;
  }

  activeTransition = new AbortController();
  const initial = activeTransition;
  showUntilReady(pageReady, initial.signal, consumeHandoff()).then(() => {
    if (!initial.signal.aborted) stopTransition();
  });

  document.addEventListener('click', async (event) => {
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
    if (pageAddress(destination) === pageAddress(location) && destination.hash) return;

    event.preventDefault();
    if (navigating) return;
    navigating = true;
    activeTransition.abort();
    restorePoster();
    activeTransition = new AbortController();
    const { signal } = activeTransition;
    setVisible(true);

    await showUntilReady(loadDestination(destination, signal), signal, false);
    if (signal.aborted) return;
    try {
      sessionStorage.setItem(handoffKey, JSON.stringify({
        url: pageAddress(destination), time: Date.now()
      }));
    } catch {
      // The destination can still use its own loading animation.
    }
    location.assign(destination.href);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigating) stopTransition();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) stopTransition();
  });
})();
