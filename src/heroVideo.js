// =========================================================================
// PURE PHOTOREALISTIC VIDEO HERO ENGINE — 168 Pre-Decoded WebP Frames
// • Zero blinking, zero buffering, zero auto-rotation
// • All 16 visible upper & lower teeth mapped individually so clicking ANY
//   tooth zooms from that tooth's coordinates and plays the full
//   explosion -> tooth focus -> cross-section slice animation!
// • Drag horizontally or scroll wheel to scrub smoothly frame-by-frame
// • Subtle cursor-following optical parallax on the intact smile
// • Click again / double-click / Esc rewinds smoothly back to the full smile
// =========================================================================

const TOTAL_FRAMES = 168;
const FRAME_PATHS = Array.from(
  { length: TOTAL_FRAMES },
  (_, i) => `/frames/f_${String(i + 1).padStart(3, '0')}.webp`
);

// Normalized bounding boxes (0..1 of 1280x720 source video frame 01)
// covering every visible upper & lower tooth in the smile arch!
const TOOTH_ZONES = [
  // Upper Arch (left -> right across image)
  { id: 'upper_r_li', x0: 0.250, y0: 0.365, x1: 0.285, y1: 0.518 },
  { id: 'upper_r_ci', x0: 0.285, y0: 0.352, x1: 0.342, y1: 0.525 },
  { id: 'upper_l_ci', x0: 0.342, y0: 0.340, x1: 0.432, y1: 0.532 },
  { id: 'upper_l_li', x0: 0.432, y0: 0.345, x1: 0.512, y1: 0.528 },
  { id: 'upper_l_ca', x0: 0.512, y0: 0.355, x1: 0.590, y1: 0.525 },
  { id: 'upper_l_p1', x0: 0.590, y0: 0.365, x1: 0.658, y1: 0.515 },
  { id: 'upper_l_p2', x0: 0.658, y0: 0.380, x1: 0.710, y1: 0.505 },
  { id: 'upper_l_m1', x0: 0.710, y0: 0.392, x1: 0.758, y1: 0.498 },
  // Lower Arch (left -> right across image)
  { id: 'lower_r_li', x0: 0.262, y0: 0.540, x1: 0.300, y1: 0.678 },
  { id: 'lower_r_ci', x0: 0.300, y0: 0.540, x1: 0.352, y1: 0.692 },
  { id: 'lower_l_ci', x0: 0.352, y0: 0.538, x1: 0.415, y1: 0.698 },
  { id: 'lower_l_li', x0: 0.415, y0: 0.538, x1: 0.482, y1: 0.698 },
  { id: 'lower_l_ca', x0: 0.482, y0: 0.535, x1: 0.552, y1: 0.688 },
  { id: 'lower_l_p1', x0: 0.552, y0: 0.528, x1: 0.618, y1: 0.674 },
  { id: 'lower_l_p2', x0: 0.618, y0: 0.518, x1: 0.676, y1: 0.656 },
  { id: 'lower_l_m1', x0: 0.676, y0: 0.508, x1: 0.738, y1: 0.638 },
];

export function initHeroVideo(heroEl, canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const frames = new Array(TOTAL_FRAMES);
  const loaded = new Array(TOTAL_FRAMES).fill(false);

  // Support optional QA query (?frame=0..167)
  const urlParams = new URLSearchParams(window.location.search);
  const qaFrameParam = urlParams.get('frame');
  const startFrame = qaFrameParam !== null
    ? Math.max(0, Math.min(TOTAL_FRAMES - 1, Number(qaFrameParam) || 0))
    : 0;

  let currentFrame = startFrame;
  let targetFrame = startFrame;
  let animState = startFrame > 0 ? 'paused' : 'idle'; // 'idle' | 'playing_fwd' | 'playing_rev' | 'scrub' | 'paused'
  let hoveredTooth = null;
  let focalOrigin = { x: 0.5, y: 0.5 };
  let activeZoom = 1.0;
  let targetZoom = 1.0;
  let pointerX = 0; // -1..1
  let pointerY = 0; // -1..1
  let smoothPX = 0;
  let smoothPY = 0;
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartFrame = 0;
  let lastDrawRect = { x: 0, y: 0, w: 1280, h: 720 };

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = heroEl.clientWidth || window.innerWidth;
    const h = heroEl.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(Math.round(currentFrame));
  }

  // Smoothly blend hero background edge color between aqua-turquoise (0..68) and clinical white (88..167)
  function getBackdropColor(frameIdx) {
    const t = Math.max(0, Math.min(1, (frameIdx - 56) / 36));
    const r = Math.round(44 + (236 - 44) * t);
    const g = Math.round(190 + (240 - 190) * t);
    const b = Math.round(192 + (241 - 192) * t);
    return `rgb(${r},${g},${b})`;
  }

  function findNearestLoaded(idx) {
    if (loaded[idx]) return frames[idx];
    for (let d = 1; d < TOTAL_FRAMES; d++) {
      if (idx - d >= 0 && loaded[idx - d]) return frames[idx - d];
      if (idx + d < TOTAL_FRAMES && loaded[idx + d]) return frames[idx + d];
    }
    return null;
  }

  function drawFrame(idx) {
    const w = heroEl.clientWidth || window.innerWidth;
    const h = heroEl.clientHeight || window.innerHeight;
    const bgCol = getBackdropColor(idx);
    heroEl.style.backgroundColor = bgCol;
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, w, h);

    const img = findNearestLoaded(idx);
    if (!img) return;

    // Cover-fit maintaining full crisp 16:9 composition
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = w / h;
    let drawW, drawH, drawX, drawY;
    if (viewRatio > imgRatio) {
      drawW = w;
      drawH = w / imgRatio;
      drawX = 0;
      drawY = (h - drawH) * 0.5;
    } else {
      drawH = h;
      drawW = h * imgRatio;
      drawX = (w - drawW) * 0.5;
      drawY = 0;
    }

    lastDrawRect = { x: drawX, y: drawY, w: drawW, h: drawH };

    // Apply subtle steady optical zoom anchored on clicked/hovered tooth + gentle cursor parallax
    const parX = -smoothPX * 10 * Math.max(0, 1 - idx / 90);
    const parY = -smoothPY * 6 * Math.max(0, 1 - idx / 90);
    const scale = activeZoom * (1.0 + (idx < 60 ? 0.018 : 0.0)); // slight margin for smooth parallax

    const ox = drawX + focalOrigin.x * drawW;
    const oy = drawY + focalOrigin.y * drawH;

    ctx.save();
    ctx.translate(ox + parX, oy + parY);
    ctx.scale(scale, scale);
    ctx.translate(-ox, -oy);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  // Convert viewport clientX/clientY to normalized 0..1 coordinates on the video frame
  function hitTestTooth(clientX, clientY) {
    const rect = heroEl.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    const nx = (lx - lastDrawRect.x) / lastDrawRect.w;
    const ny = (ly - lastDrawRect.y) / lastDrawRect.h;

    for (let i = 0; i < TOOTH_ZONES.length; i++) {
      const z = TOOTH_ZONES[i];
      if (nx >= z.x0 && nx <= z.x1 && ny >= z.y0 && ny <= z.y1) {
        return {
          ...z,
          cx: (z.x0 + z.x1) * 0.5,
          cy: (z.y0 + z.y1) * 0.5,
        };
      }
    }
    return null;
  }

  // Progressive frame loader: prioritize frame 0 + startFrame + keyframes first for instant paint!
  const priorityOrder = [];
  const seen = new Set();
  const push = (i) => {
    if (i >= 0 && i < TOTAL_FRAMES && !seen.has(i)) {
      seen.add(i);
      priorityOrder.push(i);
    }
  };
  push(startFrame);
  push(0);
  for (let i = 0; i < TOTAL_FRAMES; i += 8) push(i);
  for (let i = 0; i < TOTAL_FRAMES; i++) push(i);

  let loadCursor = 0;
  function loadNextBatch() {
    const concurrency = 8;
    for (let k = 0; k < concurrency && loadCursor < priorityOrder.length; k++) {
      const idx = priorityOrder[loadCursor++];
      const img = new Image();
      img.decoding = 'async';
      img.src = FRAME_PATHS[idx];
      img.onload = () => {
        frames[idx] = img;
        loaded[idx] = true;
        if (idx === Math.round(currentFrame)) drawFrame(idx);
        if (loadCursor < priorityOrder.length) loadNextBatch();
      };
      img.onerror = () => {
        if (loadCursor < priorityOrder.length) loadNextBatch();
      };
    }
  }
  loadNextBatch();

  // Pointer & Click Controls (ZERO blinking, silky frame-by-frame!)
  heroEl.addEventListener('pointermove', (e) => {
    const rect = heroEl.getBoundingClientRect();
    pointerX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    pointerY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

    if (isDragging) {
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) dragMoved = true;
      animState = 'scrub';
      const deltaFrames = (dx / Math.max(rect.width * 0.65, 320)) * (TOTAL_FRAMES - 1);
      targetFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, dragStartFrame + deltaFrames));
      return;
    }

    if (currentFrame < 14) {
      hoveredTooth = hitTestTooth(e.clientX, e.clientY);
      canvas.style.cursor = hoveredTooth ? 'pointer' : 'grab';
      if (hoveredTooth) {
        focalOrigin = { x: hoveredTooth.cx, y: hoveredTooth.cy };
        targetZoom = 1.045;
      } else {
        targetZoom = 1.0;
      }
    } else {
      hoveredTooth = null;
      canvas.style.cursor = 'pointer';
      targetZoom = 1.0;
    }
  });

  heroEl.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
    hoveredTooth = null;
    if (!isDragging) targetZoom = 1.0;
  });

  heroEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartFrame = currentFrame;
    canvas.style.cursor = 'grabbing';
  });

  heroEl.addEventListener('pointerup', (e) => {
    const wasDrag = dragMoved;
    isDragging = false;
    if (wasDrag) {
      canvas.style.cursor = 'grab';
      return;
    }

    // Clicking ANY tooth in the smile triggers smooth explode -> focus -> slice sequence
    // anchored directly on the coordinates of the tooth you clicked!
    if (currentFrame < 28) {
      const hit = hitTestTooth(e.clientX, e.clientY);
      if (hit) {
        focalOrigin = { x: hit.cx, y: hit.cy };
        // Brief punch-in zoom originates right from the touched tooth, then relaxes to full cutaway!
        activeZoom = 1.08;
      } else {
        focalOrigin = { x: 0.5, y: 0.5 };
      }
      targetFrame = TOTAL_FRAMES - 1;
      targetZoom = 1.0;
      animState = 'playing_fwd';
    } else {
      // Clicking when sliced/exploded smoothly rewinds back to the intact smile!
      focalOrigin = { x: 0.5, y: 0.5 };
      targetFrame = 0;
      targetZoom = 1.0;
      animState = 'playing_rev';
    }
  });

  heroEl.addEventListener('dblclick', () => {
    focalOrigin = { x: 0.5, y: 0.5 };
    targetFrame = 0;
    targetZoom = 1.0;
    animState = 'playing_rev';
  });

  // Allow normal page scrolling down to the doctor details effortlessly;
  // pinch-zoom / horizontal drag / clicking any tooth drives frame-by-frame scrubbing!
  heroEl.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        animState = 'scrub';
        targetFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetFrame + e.deltaX * 0.25));
        targetZoom = 1.0;
      }
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentFrame > 0) {
      focalOrigin = { x: 0.5, y: 0.5 };
      targetFrame = 0;
      targetZoom = 1.0;
      animState = 'playing_rev';
    }
  });

  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(heroEl);
  }
  resizeCanvas();

  // Silky 60fps render loop (frame-accurate playback & scrubbing, ZERO flicker)
  let lastTs = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;

    if (animState === 'playing_fwd') {
      currentFrame = Math.min(TOTAL_FRAMES - 1, currentFrame + dt * 24);
      targetFrame = currentFrame;
      if (currentFrame >= TOTAL_FRAMES - 1) animState = 'paused';
    } else if (animState === 'playing_rev') {
      currentFrame = Math.max(0, currentFrame - dt * 32);
      targetFrame = currentFrame;
      if (currentFrame <= 0) animState = 'idle';
    } else {
      const kf = 1 - Math.exp(-12.0 * dt);
      currentFrame += (targetFrame - currentFrame) * kf;
      if (Math.abs(targetFrame - currentFrame) < 0.05) currentFrame = targetFrame;
    }

    const kz = 1 - Math.exp(-6.5 * dt);
    activeZoom += (targetZoom - activeZoom) * kz;
    smoothPX += (pointerX - smoothPX) * kz;
    smoothPY += (pointerY - smoothPY) * kz;

    drawFrame(Math.round(currentFrame));
  }
  requestAnimationFrame(tick);
}
