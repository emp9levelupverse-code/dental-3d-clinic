// =========================================================================
// REUSABLE ZERO-BLINK CURSOR & TOUCH SCRUB CANVAS MODULE
// • Desktop: move mouse left ↔ right across card to scrub smoothly
// • Mobile (iOS Safari / Android Chrome):
//     - 1-finger horizontal swipe scrubs frames smoothly (vertical scrolls page)
//     - Distinguishes horizontal scrub vs quick tap so scrubbing never opens modal
//     - Auto-fades gesture indicator pill on first interaction
//     - IntersectionObserver pauses idle redraws offscreen for cool mobile GPU
// =========================================================================

const SCRUB_TAP_THRESHOLD_PX = 10;

export function initCursorScrubCard(containerEl) {
  const folder = containerEl.getAttribute('data-scrub-folder');
  const count = Number(containerEl.getAttribute('data-scrub-count') || 0);
  const bgHex = containerEl.getAttribute('data-scrub-bg') || '#eef2f3';
  const startFrac = Math.max(0, Math.min(1, Number(containerEl.getAttribute('data-scrub-start') ?? 0)));
  const startIdx = Math.round(startFrac * Math.max(0, count - 1));
  const canvas = containerEl.querySelector('canvas');
  if (!folder || count < 2 || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const frames = new Array(count);
  const loaded = new Array(count).fill(false);
  const framePath = (idx) => `${folder}f_${String(idx + 1).padStart(3, '0')}.webp`;

  // Also grab parent clickable card (e.g., .zone-card or .skull-strip) for tap/scrub coordination
  const examineHost = containerEl.closest('[data-examine]') || containerEl;

  let current = startIdx;
  let target = startIdx;
  let hovering = false;
  let isVisible = true;
  let hasInteracted = false;

  // Touch drag state
  let touchPointerId = null;
  let touchMode = 'none'; // 'none' | 'pending' | 'scrub' | 'scroll'
  let startX = 0;
  let startY = 0;
  let startFrame = startIdx;
  let scrubSuppressTimer = 0;

  function markInteracted() {
    if (hasInteracted) return;
    hasInteracted = true;
    containerEl.classList.add('is-interacted');
    examineHost.classList.add('is-interacted');
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(containerEl.clientWidth || 320, 1);
    const h = Math.max(containerEl.clientHeight || 200, 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(Math.round(current));
  }

  function nearest(idx) {
    if (loaded[idx]) return frames[idx];
    for (let d = 1; d < count; d++) {
      if (idx - d >= 0 && loaded[idx - d]) return frames[idx - d];
      if (idx + d < count && loaded[idx + d]) return frames[idx + d];
    }
    return null;
  }

  function draw(idx) {
    const w = Math.max(containerEl.clientWidth || 320, 1);
    const h = Math.max(containerEl.clientHeight || 200, 1);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    const img = nearest(idx);
    if (!img) return;

    const ir = img.naturalWidth / img.naturalHeight;
    const vr = w / h;
    let dw, dh, dx, dy;
    if (vr > ir) {
      dw = w;
      dh = w / ir;
      dx = 0;
      dy = (h - dh) * 0.5;
    } else {
      dh = h;
      dw = h * ir;
      dx = (w - dw) * 0.5;
      dy = 0;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Prioritize start frame + evenly spaced keyframes for instant responsiveness
  const order = [];
  const seen = new Set();
  const push = (i) => {
    if (i >= 0 && i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  push(startIdx);
  push(0);
  for (let i = 0; i < count; i += 6) push(i);
  for (let i = 0; i < count; i++) push(i);

  let cursor = 0;
  function loadBatch() {
    for (let k = 0; k < 4 && cursor < order.length; k++) {
      const idx = order[cursor++];
      const img = new Image();
      img.decoding = 'async';
      img.src = framePath(idx);
      img.onload = () => {
        frames[idx] = img;
        loaded[idx] = true;
        if (idx === Math.round(current)) draw(idx);
        if (cursor < order.length) loadBatch();
      };
      img.onerror = () => {
        if (cursor < order.length) loadBatch();
      };
    }
  }
  loadBatch();

  // Desktop hover scrub (untouched feel!)
  containerEl.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = true;
  });

  containerEl.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = false;
  });

  containerEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    touchPointerId = e.pointerId;
    touchMode = 'pending';
    startX = e.clientX;
    startY = e.clientY;
    startFrame = current;
  });

  containerEl.addEventListener('pointermove', (e) => {
    const r = containerEl.getBoundingClientRect();
    if (r.width <= 0) return;

    // Desktop mouse hover scrubbing
    if (e.pointerType === 'mouse') {
      const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      target = t * (count - 1);
      markInteracted();
      return;
    }

    // Touch horizontal swipe scrubbing (vertical swipe scrolls page!)
    if (e.pointerId !== touchPointerId || touchMode === 'none' || touchMode === 'scroll') return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const dist = Math.hypot(dx, dy);

    if (touchMode === 'pending' && dist > SCRUB_TAP_THRESHOLD_PX) {
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        touchMode = 'scroll';
        return;
      }
      touchMode = 'scrub';
      markInteracted();
      containerEl.style.touchAction = 'none';
      examineHost.dataset.didScrub = '1';
      clearTimeout(scrubSuppressTimer);
      try { containerEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }

    if (touchMode === 'scrub') {
      const deltaFrames = (dx / Math.max(r.width * 0.72, 180)) * (count - 1);
      target = Math.max(0, Math.min(count - 1, startFrame + deltaFrames));
    }
  });

  function finishTouch(e) {
    if (e.pointerType === 'mouse' || e.pointerId !== touchPointerId) return;
    const wasScrub = touchMode === 'scrub';
    touchPointerId = null;
    touchMode = 'none';
    containerEl.style.touchAction = 'pan-y';
    try { containerEl.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }

    if (wasScrub) {
      // Suppress synthetic click firing immediately after a horizontal scrub swipe
      examineHost.dataset.didScrub = '1';
      clearTimeout(scrubSuppressTimer);
      scrubSuppressTimer = window.setTimeout(() => {
        delete examineHost.dataset.didScrub;
      }, 360);
    }
  }

  containerEl.addEventListener('pointerup', finishTouch);
  containerEl.addEventListener('pointercancel', finishTouch);

  // Stop vertical page bounce/scroll ONLY when actively horizontal-scrubbing
  containerEl.addEventListener(
    'touchmove',
    (e) => {
      if (touchMode === 'scrub' && e.cancelable) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Pause rendering updates when scrolled out of view
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    ).observe(containerEl);
  }

  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(containerEl);
  }
  resize();

  let last = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!isVisible) return;
    if (!hovering && touchMode !== 'scrub' && Math.abs(target - current) < 0.05) return;
    const k = 1 - Math.exp(-11.0 * dt);
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.05) current = target;
    draw(Math.round(current));
  }
  requestAnimationFrame(tick);
}
