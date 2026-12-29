// =========================================================================
// REUSABLE ZERO-BLINK CURSOR-SCRUB CANVAS MODULE
// Turns any extracted WebP frame sequence into a silky 60fps interactive
// cursor-movement video card (move mouse left -> right to scrub frames!).
// =========================================================================

export function initCursorScrubCard(containerEl) {
  const folder = containerEl.getAttribute('data-scrub-folder');
  const count = Number(containerEl.getAttribute('data-scrub-count') || 0);
  const bgHex = containerEl.getAttribute('data-scrub-bg') || '#eef2f3';
  const startFrac = Math.max(0, Math.min(1, Number(containerEl.getAttribute('data-scrub-start') ?? 0)));
  const startIdx = Math.round(startFrac * Math.max(0, count - 1));
  const canvas = containerEl.querySelector('canvas');
  if (!folder || count < 2 || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  const frames = new Array(count);
  const loaded = new Array(count).fill(false);

  const framePath = (idx) => `${folder}f_${String(idx + 1).padStart(3, '0')}.webp`;

  let current = startIdx;
  let target = startIdx;
  let hovering = false;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = containerEl.clientWidth || 640;
    const h = containerEl.clientHeight || 400;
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
    const w = containerEl.clientWidth || 640;
    const h = containerEl.clientHeight || 400;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    const img = nearest(idx);
    if (!img) return;

    // Cover-fit cleanly inside the rounded card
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

  // Prioritize frame 0 + evenly spaced keyframes so scrubbing works instantly even while loading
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
    for (let k = 0; k < 6 && cursor < order.length; k++) {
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

  containerEl.addEventListener('pointerenter', () => {
    hovering = true;
  });
  containerEl.addEventListener('pointerleave', () => {
    hovering = false;
  });
  containerEl.addEventListener('pointermove', (e) => {
    const r = containerEl.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    target = t * (count - 1);
  });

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
    if (!hovering && Math.abs(target - current) < 0.05) return;
    const k = 1 - Math.exp(-11.0 * dt);
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.05) current = target;
    draw(Math.round(current));
  }
  requestAnimationFrame(tick);
}
