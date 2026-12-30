// =========================================================================
// PURE PHOTOREALISTIC VIDEO HERO ENGINE — 168 Pre-Decoded WebP Frames
// • Zero blinking, zero buffering, zero auto-rotation
// • All 16 visible upper & lower teeth mapped individually so clicking/tapping
//   ANY tooth zooms from that tooth's coordinates and plays the full
//   explosion -> tooth focus -> cross-section slice animation!
// • Desktop: hover parallax, tooth zoom cue, drag scrub, horizontal wheel
// • Mobile (iOS Safari / Android Chrome):
//     - 1-finger horizontal swipe smoothly scrubs frames (vertical swipe scrolls page)
//     - 2-finger pinch-to-zoom (up to 2.6×) & pan while zoomed
//     - Accurate tap detection (10px threshold) so dragging never triggers slice
//     - Auto-fading gesture hint after first interaction
// • Click/tap again / double-click / Esc rewinds smoothly back to full smile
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

const TAP_THRESHOLD_PX = 10;

export function initHeroVideo(heroEl, canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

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
  let panX = 0;
  let panY = 0;
  let targetPanX = 0;
  let targetPanY = 0;
  let pointerX = 0; // -1..1 (mouse parallax only)
  let pointerY = 0; // -1..1
  let smoothPX = 0;
  let smoothPY = 0;
  let hasInteracted = false;

  // Unified pointer & pinch state
  const activePointers = new Map(); // pointerId -> { x, y, type }
  let primaryPointerId = null;
  let gestureMode = 'none'; // 'none' | 'pending' | 'scrub' | 'pan' | 'scroll' | 'pinch'
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartFrame = 0;
  let dragStartPanX = 0;
  let dragStartPanY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let lastTapTime = 0;
  let lastDrawRect = { x: 0, y: 0, w: 1280, h: 720 };

  function markInteracted() {
    if (hasInteracted) return;
    hasInteracted = true;
    heroEl.classList.add('is-interacted');
  }

  function clampPan(px, py, z) {
    if (z <= 1.02) return { x: 0, y: 0 };
    const w = heroEl.clientWidth || 360;
    const h = heroEl.clientHeight || 240;
    const maxX = Math.max(0, (w * (z - 1)) * 0.55);
    const maxY = Math.max(0, (h * (z - 1)) * 0.55);
    return {
      x: Math.max(-maxX, Math.min(maxX, px)),
      y: Math.max(-maxY, Math.min(maxY, py)),
    };
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(heroEl.clientWidth || window.innerWidth, 1);
    const h = Math.max(heroEl.clientHeight || 240, 1);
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
    const w = Math.max(heroEl.clientWidth || window.innerWidth, 1);
    const h = Math.max(heroEl.clientHeight || 240, 1);
    const bgCol = getBackdropColor(idx);
    heroEl.style.backgroundColor = bgCol;
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, w, h);

    const img = findNearestLoaded(idx);
    if (!img) return;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = w / h;
    let drawW, drawH, drawX, drawY;

    // On narrow/tall portrait containers, contain-fit so zero teeth get clipped on the left/right edges
    const useContain = viewRatio < 1.25;
    if (useContain) {
      if (viewRatio > imgRatio) {
        drawH = h;
        drawW = h * imgRatio;
      } else {
        drawW = w;
        drawH = w / imgRatio;
      }
      drawX = (w - drawW) * 0.5;
      drawY = (h - drawH) * 0.5;
    } else if (viewRatio > imgRatio) {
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

    const parX = -smoothPX * 10 * Math.max(0, 1 - idx / 90);
    const parY = -smoothPY * 6 * Math.max(0, 1 - idx / 90);
    const scale = activeZoom * (1.0 + (idx < 60 && activeZoom <= 1.05 ? 0.018 : 0.0));

    const ox = drawX + focalOrigin.x * drawW;
    const oy = drawY + focalOrigin.y * drawH;

    ctx.save();
    ctx.translate(ox + parX + panX, oy + parY + panY);
    ctx.scale(scale, scale);
    ctx.translate(-ox, -oy);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  function hitTestTooth(clientX, clientY) {
    const rect = heroEl.getBoundingClientRect();
    const lx = clientX - rect.left - panX;
    const ly = clientY - rect.top - panY;
    const ox = lastDrawRect.x + focalOrigin.x * lastDrawRect.w;
    const oy = lastDrawRect.y + focalOrigin.y * lastDrawRect.h;
    const unscaledX = ox + (lx - ox) / Math.max(activeZoom, 1);
    const unscaledY = oy + (ly - oy) / Math.max(activeZoom, 1);
    const nx = (unscaledX - lastDrawRect.x) / lastDrawRect.w;
    const ny = (unscaledY - lastDrawRect.y) / lastDrawRect.h;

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

  function triggerTapAction(clientX, clientY) {
    markInteracted();
    if (currentFrame < 28) {
      const hit = hitTestTooth(clientX, clientY);
      if (hit) {
        focalOrigin = { x: hit.cx, y: hit.cy };
        activeZoom = 1.08;
      } else {
        focalOrigin = { x: 0.5, y: 0.5 };
      }
      targetFrame = TOTAL_FRAMES - 1;
      targetZoom = 1.0;
      targetPanX = 0;
      targetPanY = 0;
      animState = 'playing_fwd';
    } else {
      focalOrigin = { x: 0.5, y: 0.5 };
      targetFrame = 0;
      targetZoom = 1.0;
      targetPanX = 0;
      targetPanY = 0;
      animState = 'playing_rev';
    }
  }

  function resetToSmile() {
    focalOrigin = { x: 0.5, y: 0.5 };
    targetFrame = 0;
    targetZoom = 1.0;
    targetPanX = 0;
    targetPanY = 0;
    animState = 'playing_rev';
  }

  // Progressive frame loader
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
    const concurrency = 6;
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

  function getPinchDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  function getPinchCenter() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return { x: 0, y: 0 };
    return {
      x: (pts[0].x + pts[1].x) * 0.5,
      y: (pts[0].y + pts[1].y) * 0.5,
    };
  }

  // Unified Pointer / Touch Controls
  heroEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });

    if (activePointers.size === 2) {
      // Enter 2-finger pinch-to-zoom smoothly!
      gestureMode = 'pinch';
      heroEl.style.touchAction = 'none';
      pinchStartDist = Math.max(getPinchDistance(), 1);
      pinchStartZoom = targetZoom;
      const rect = heroEl.getBoundingClientRect();
      const center = getPinchCenter();
      focalOrigin = {
        x: Math.max(0.15, Math.min(0.85, (center.x - rect.left - lastDrawRect.x) / Math.max(lastDrawRect.w, 1))),
        y: Math.max(0.15, Math.min(0.85, (center.y - rect.top - lastDrawRect.y) / Math.max(lastDrawRect.h, 1))),
      };
      markInteracted();
      try { heroEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      return;
    }

    if (activePointers.size === 1) {
      primaryPointerId = e.pointerId;
      gestureMode = 'pending';
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartFrame = currentFrame;
      dragStartPanX = targetPanX;
      dragStartPanY = targetPanY;
      if (e.pointerType === 'mouse') {
        canvas.style.cursor = 'grabbing';
        try { heroEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
    }
  });

  heroEl.addEventListener('pointermove', (e) => {
    const rect = heroEl.getBoundingClientRect();

    // Update tracked active pointer coordinates
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    }

    // 2-finger pinch-to-zoom
    if (gestureMode === 'pinch' && activePointers.size >= 2) {
      const dist = Math.max(getPinchDistance(), 1);
      targetZoom = Math.max(1.0, Math.min(2.6, pinchStartZoom * (dist / pinchStartDist)));
      const clamped = clampPan(targetPanX, targetPanY, targetZoom);
      targetPanX = clamped.x;
      targetPanY = clamped.y;
      return;
    }

    // Active 1-finger or mouse drag
    if (primaryPointerId === e.pointerId && (gestureMode === 'pending' || gestureMode === 'scrub' || gestureMode === 'pan')) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      const dist = Math.hypot(dx, dy);

      if (gestureMode === 'pending' && dist > TAP_THRESHOLD_PX) {
        if (targetZoom > 1.05) {
          gestureMode = 'pan';
          heroEl.style.touchAction = 'none';
          markInteracted();
          try { heroEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        } else if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) * 1.15) {
          // Clearly a vertical scroll gesture on mobile — let the page scroll smoothly!
          gestureMode = 'scroll';
          return;
        } else {
          gestureMode = 'scrub';
          markInteracted();
          if (e.pointerType !== 'mouse') {
            heroEl.style.touchAction = 'none';
          }
          try { heroEl.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        }
      }

      if (gestureMode === 'pan') {
        const clamped = clampPan(dragStartPanX + dx, dragStartPanY + dy, targetZoom);
        targetPanX = clamped.x;
        targetPanY = clamped.y;
        return;
      }

      if (gestureMode === 'scrub') {
        animState = 'scrub';
        const deltaFrames = (dx / Math.max(rect.width * 0.65, 260)) * (TOTAL_FRAMES - 1);
        targetFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, dragStartFrame + deltaFrames));
        return;
      }
      return;
    }

    // Desktop hover-only parallax & tooth hover cursor
    if (e.pointerType === 'mouse' && activePointers.size === 0) {
      pointerX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      pointerY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

      if (currentFrame < 14 && targetZoom <= 1.05) {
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
    }
  });

  function finishPointer(e, canceled) {
    activePointers.delete(e.pointerId);
    try { heroEl.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }

    if (e.pointerType === 'mouse') {
      canvas.style.cursor = currentFrame < 14 ? (hoveredTooth ? 'pointer' : 'grab') : 'pointer';
    }

    if (activePointers.size === 0) {
      const prevMode = gestureMode;
      gestureMode = 'none';
      primaryPointerId = null;
      heroEl.style.touchAction = targetZoom > 1.05 ? 'none' : 'pan-y';

      // Quick, clean tap (never triggered on drag, scroll, pinch, or cancel!)
      if (!canceled && prevMode === 'pending') {
        const now = performance.now();
        if (e.pointerType !== 'mouse' && now - lastTapTime < 280 && targetZoom > 1.05) {
          // Double-tap while zoomed resets zoom & rewinds nicely
          lastTapTime = 0;
          resetToSmile();
          return;
        }
        lastTapTime = now;
        triggerTapAction(e.clientX, e.clientY);
      }
    } else if (gestureMode === 'pinch' && activePointers.size === 1) {
      const remaining = Array.from(activePointers.entries())[0];
      primaryPointerId = remaining[0];
      dragStartX = remaining[1].x;
      dragStartY = remaining[1].y;
      dragStartPanX = targetPanX;
      dragStartPanY = targetPanY;
      gestureMode = targetZoom > 1.05 ? 'pan' : 'none';
    }
  }

  heroEl.addEventListener('pointerup', (e) => finishPointer(e, false));
  heroEl.addEventListener('pointercancel', (e) => finishPointer(e, true));

  // Prevent browser scroll ONLY when actively scrubbing/panning/pinching on touch
  heroEl.addEventListener(
    'touchmove',
    (e) => {
      if (gestureMode === 'scrub' || gestureMode === 'pan' || gestureMode === 'pinch' || e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
      }
    },
    { passive: false }
  );

  heroEl.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointerX = 0;
    pointerY = 0;
    hoveredTooth = null;
    if (activePointers.size === 0 && targetZoom <= 1.05) {
      targetZoom = 1.0;
    }
  });

  heroEl.addEventListener('dblclick', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    resetToSmile();
  });

  // Desktop horizontal wheel scrub (vertical wheel scrolls page normally)
  heroEl.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        markInteracted();
        animState = 'scrub';
        targetFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetFrame + e.deltaX * 0.25));
        targetZoom = 1.0;
      }
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (currentFrame > 0 || targetZoom > 1.05)) {
      resetToSmile();
    }
  });

  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(heroEl);
  }
  resizeCanvas();

  // Pause unnecessary GPU redraws if scrolled completely off-screen
  let isVisible = true;
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.02 }
    ).observe(heroEl);
  }

  // Silky 60fps render loop (frame-accurate playback & scrubbing, ZERO flicker)
  let lastTs = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;
    if (!isVisible) return;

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

    const kz = 1 - Math.exp(-7.5 * dt);
    activeZoom += (targetZoom - activeZoom) * kz;
    panX += (targetPanX - panX) * kz;
    panY += (targetPanY - panY) * kz;
    smoothPX += (pointerX - smoothPX) * kz;
    smoothPY += (pointerY - smoothPY) * kz;

    drawFrame(Math.round(currentFrame));
  }
  requestAnimationFrame(tick);
}
