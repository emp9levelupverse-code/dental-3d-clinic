// =========================================================================
// PHOTOREALISTIC INTERACTIVE EXAMINE MODAL & MOBILE BOTTOM SHEET
// • Desktop (>768px): sleek side-by-side viewer, mouse hover scrub, drag
//   pan/scrub, scroll-wheel zoom (up to 2.6×), Reset & Close
// • Mobile (<=768px):
//     - Unobstructed upper interactive 3D stage (touch-action: none)
//     - Compact non-blocking bottom sheet with swipe-down-to-dismiss &
//       tap-handle collapse/expand so 3D anatomy stays clearly visible
//     - 1-finger drag scrub/pan, 2-finger pinch-to-zoom (up to 3.0×),
//       double-tap to reset zoom
//     - 44×44px floating close button + backdrop tap-to-close
//     - Auto-fading gesture hint after first touch/interaction
// =========================================================================

const EXAMINE_PRESETS = {
  teeth: {
    kicker: '01 · Full Dentition',
    title: 'Teeth',
    desc: 'Move your cursor left to right to smoothly rotate the realistic jaw 180° and examine bite alignment across every tooth.',
    teeth: 'Incisors (8) · Canines (4) · Premolars (8) · Molars (8–12)',
    type: 'scrub',
    folder: '/frames_teeth_clean/',
    count: 93,
    startFrac: 0.48,
    bg: '#eaf1f3',
    hint: 'Move cursor or drag left ↔ right to rotate 180° · Scroll to zoom',
    touchHint: 'Drag to rotate 180° · Pinch to zoom',
  },
  sensitivity: {
    kicker: '02 · Nerve Pathway',
    title: 'Sensitivity',
    desc: 'Scrub left to right to trace cold droplets triggering electric impulses down the root canals into the main alveolar jaw nerve.',
    teeth: 'Enamel → Dentin Tubules → Pulp → Yellow Sensory Nerve',
    type: 'scrub',
    folder: '/frames_sensitivity_clean/',
    count: 91,
    startFrac: 0.0,
    bg: '#1d2428',
    hint: 'Move cursor or drag left ↔ right to scrub pulse · Scroll to zoom',
    touchHint: 'Drag to scrub pulse · Pinch to zoom',
  },
  cavity: {
    kicker: '03 · Decay Progression',
    title: 'Cavity',
    desc: 'Watch early surface enamel decay spread inward through golden dentin until cold triggers fire pain along the yellow nerve trunk.',
    teeth: 'Stage 1 Enamel → Stage 2 Cavity → Stage 3 Dentin → Stage 4 Pulp',
    type: 'scrub',
    folder: '/frames_cavity_clean/',
    count: 89,
    startFrac: 0.0,
    bg: '#192023',
    hint: 'Move cursor or drag left ↔ right to scrub decay · Scroll to zoom',
    touchHint: 'Drag to scrub decay · Pinch to zoom',
  },
  gums: {
    kicker: '04 · Foundation & Bone',
    title: 'Gums',
    desc: 'Healthy pink gingiva and spongy trabecular alveolar bone anchor twin molar roots while nerves and blood vessels pulse inside.',
    teeth: 'Gingiva · Trabecular Bone · Pulp · Nerve / Artery / Vein',
    type: 'scrub',
    folder: '/frames_gums_clean/',
    count: 24,
    startFrac: 0.0,
    bg: '#f7f9fa',
    hint: 'Move cursor or drag left ↔ right to scrub impulses · Scroll to zoom',
    touchHint: 'Drag to scrub impulses · Pinch to zoom',
  },
  skull: {
    kicker: 'Full Jaw Anatomy',
    title: 'Skull & Nerve Network',
    desc: 'Move your cursor left to right to orbit the translucent skull and trace live electrical impulses firing through the trigeminal nerves, arteries, and tooth roots.',
    teeth: 'Superior & Inferior Alveolar Nerves · Complete Root Network',
    type: 'scrub',
    folder: '/frames_skull_clean/',
    count: 75,
    startFrac: 0.0,
    bg: '#f3f5f6',
    hint: 'Move cursor or drag left ↔ right to orbit · Scroll to zoom up to 2.6×',
    touchHint: 'Drag to orbit skull · Pinch to zoom',
  },
  front: {
    kicker: 'Zone View · Anterior',
    title: 'Front Teeth',
    desc: 'Move your cursor left to right to orbit around the central incisors, lateral incisors, canine, and exposed roots resting in healthy gums.',
    teeth: 'Maxillary #7–#10 · Mandibular #23–#26',
    type: 'scrub',
    folder: '/frames_front_clean/',
    count: 70,
    startFrac: 0.0,
    bg: '#d9e2e7',
    hint: 'Move cursor or drag left ↔ right to orbit · Scroll to zoom',
    touchHint: 'Drag to orbit front teeth · Pinch to zoom',
  },
  'side-upper': {
    kicker: 'Zone View · Maxillary Side',
    title: 'Side Upper',
    desc: 'Move your cursor left to right to orbit the isolated upper jaw arch—inspecting maxillary molars, premolars, canines, and the front smile line.',
    teeth: 'Maxillary Canines (#6, #11) & Premolars (#4, #5, #12, #13)',
    type: 'scrub',
    folder: '/frames_side_upper_clean/',
    count: 70,
    startFrac: 0.0,
    bg: '#d5dce0',
    hint: 'Move cursor or drag left ↔ right to orbit upper arch · Scroll to zoom',
    touchHint: 'Drag to orbit upper arch · Pinch to zoom',
  },
  'side-lower': {
    kicker: 'Zone View · Mandibular Side',
    title: 'Side Lower',
    desc: 'Move your cursor left to right to orbit the isolated lower jaw arch—inspecting mandibular molars, premolars, canines, and chewing surfaces.',
    teeth: 'Mandibular Canines (#22, #27) & Premolars (#20, #21, #28, #29)',
    type: 'scrub',
    folder: '/frames_side_lower_clean/',
    count: 70,
    startFrac: 0.0,
    bg: '#d5dbdc',
    hint: 'Move cursor or drag left ↔ right to orbit lower arch · Scroll to zoom',
    touchHint: 'Drag to orbit lower arch · Pinch to zoom',
  },
  back: {
    kicker: 'Zone View · Posterior',
    title: 'Back Teeth (Molars)',
    desc: 'Move your cursor left to right to orbit around the first, second, and third molars—showing deep chewing grooves and strong bifurcated roots.',
    teeth: 'Molars #1–#3 · #14–#19 · #30–#32',
    type: 'scrub',
    folder: '/frames_back_clean/',
    count: 70,
    startFrac: 0.0,
    bg: '#dde6ea',
    hint: 'Move cursor or drag left ↔ right to orbit · Scroll to zoom',
    touchHint: 'Drag to orbit molars · Pinch to zoom',
  },
  'front-up': {
    kicker: 'Maxillary Arch',
    title: 'Front Up',
    desc: 'Move your cursor left to right to orbit from the lateral arch straight into the upper anterior smile line—highlighting central incisors, lateral incisors, and canines.',
    teeth: 'Upper Anterior #6–#11 · Smile Line & Overjet',
    type: 'scrub',
    folder: '/frames_front_up_clean/',
    count: 70,
    startFrac: 1.0,
    bg: '#d5dfe1',
    hint: 'Move cursor or drag left ↔ right to orbit · Scroll to zoom',
    touchHint: 'Drag to orbit smile arch · Pinch to zoom',
  },
  'front-back': {
    kicker: 'Lingual View',
    title: 'Front Back',
    desc: 'Move your cursor left to right to open and close the arch—exposing the inner lingual surfaces, bite contact, and posterior molar alignment.',
    teeth: 'Lingual Surfaces · Bite Occlusion · Inner Gumline',
    type: 'scrub',
    folder: '/frames_front_back_clean/',
    count: 70,
    startFrac: 0.0,
    bg: '#d0d9da',
    hint: 'Move cursor or drag left ↔ right to open/close · Scroll to zoom',
    touchHint: 'Drag to open / close bite · Pinch to zoom',
  },
  labeled: {
    kicker: 'Complete Arch Guide',
    title: 'All Tooth Types',
    desc: 'Move your cursor left to right to smoothly close and open the labeled jaw—showing Incisors, Canines, Premolars, and Molars together.',
    teeth: 'Incisors (8) · Canines (4) · Premolars (8) · Molars (12)',
    type: 'scrub',
    folder: '/frames_labeled_clean/',
    count: 65,
    startFrac: 0.0,
    bg: '#e4edf0',
    hint: 'Move cursor or drag left ↔ right to open/close · Scroll to zoom',
    touchHint: 'Drag to open / close jaw · Pinch to zoom',
  },
};

export function initExamineModal() {
  const modal = document.getElementById('examine-modal');
  const modalCard = modal?.querySelector('.modal-card');
  const canvas = document.getElementById('modal-canvas');
  const stage = canvas?.parentElement;
  const infoPanel = modal?.querySelector('.modal-info');
  const sheetHandle = document.getElementById('sheet-handle');
  const kickerEl = document.getElementById('modal-kicker');
  const titleEl = document.getElementById('modal-title');
  const descEl = document.getElementById('modal-desc');
  const teethEl = document.getElementById('modal-teeth');
  const hintEl = modal?.querySelector('.modal-hint');
  const stageHintText = document.getElementById('modal-gesture-text');
  const resetBtn = document.getElementById('modal-reset');

  if (!modal || !canvas || !stage) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const cache = new Map();
  let isOpen = false;
  let rafId = 0;
  let preset = EXAMINE_PRESETS.teeth;

  let currentFrame = 0;
  let targetFrame = 0;
  let zoom = 1;
  let targetZoom = 1;
  let panX = 0;
  let panY = 0;
  let targetPanX = 0;
  let targetPanY = 0;

  // Unified pointer & pinch state on stage
  const pointers = new Map(); // pointerId -> { x, y, type }
  let primaryId = null;
  let mode = 'none'; // 'none' | 'scrub' | 'pan' | 'pinch'
  let sx = 0;
  let sy = 0;
  let dragStartFrame = 0;
  let dragStartPanX = 0;
  let dragStartPanY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let lastTapTs = 0;

  // Bottom sheet swipe-down / compact state
  let sheetCollapsed = false;
  let sheetDragActive = false;
  let sheetStartY = 0;
  let sheetDeltaY = 0;
  let sheetMoved = false;

  function isMobileLayout() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  function markStageInteracted() {
    stage.classList.add('is-interacted');
  }

  function clampPan(px, py, z) {
    if (z <= 1.02) return { x: 0, y: 0 };
    const w = stage.clientWidth || 360;
    const h = stage.clientHeight || 300;
    const maxX = Math.max(0, w * (z - 1) * 0.65);
    const maxY = Math.max(0, h * (z - 1) * 0.65);
    return {
      x: Math.max(-maxX, Math.min(maxX, px)),
      y: Math.max(-maxY, Math.min(maxY, py)),
    };
  }

  function getPinchDistance() {
    const pts = Array.from(pointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  function loadScrub(folder, count, startIdx) {
    if (cache.has(folder)) return cache.get(folder);
    const entry = {
      frames: new Array(count),
      loaded: new Array(count).fill(false),
    };
    cache.set(folder, entry);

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
    for (let i = 0; i < count; i += 5) push(i);
    for (let i = 0; i < count; i++) push(i);

    let cursor = 0;
    const loadBatch = () => {
      for (let k = 0; k < 6 && cursor < order.length; k++) {
        const idx = order[cursor++];
        const img = new Image();
        img.decoding = 'async';
        img.src = `${folder}f_${String(idx + 1).padStart(3, '0')}.webp`;
        img.onload = () => {
          entry.frames[idx] = img;
          entry.loaded[idx] = true;
          if (isOpen && preset.folder === folder && idx === Math.round(currentFrame)) {
            draw();
          }
          if (cursor < order.length) loadBatch();
        };
        img.onerror = () => {
          if (cursor < order.length) loadBatch();
        };
      }
    };
    loadBatch();
    return entry;
  }

  function loadSingleImage(src) {
    if (cache.has(src)) return cache.get(src);
    const entry = { img: null, ready: false };
    cache.set(src, entry);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    img.onload = () => {
      entry.img = img;
      entry.ready = true;
      if (isOpen && preset.src === src) draw();
    };
    return entry;
  }

  function getActiveImage() {
    if (preset.type === 'image') {
      const entry = cache.get(preset.src);
      return entry?.ready ? entry.img : null;
    }
    const entry = cache.get(preset.folder);
    if (!entry) return null;
    const idx = Math.max(0, Math.min(preset.count - 1, Math.round(currentFrame)));
    if (entry.loaded[idx]) return entry.frames[idx];
    for (let d = 1; d < preset.count; d++) {
      if (idx - d >= 0 && entry.loaded[idx - d]) return entry.frames[idx - d];
      if (idx + d < preset.count && entry.loaded[idx + d]) return entry.frames[idx + d];
    }
    return null;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(stage.clientWidth || 360, 1);
    const h = Math.max(stage.clientHeight || 280, 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    const w = Math.max(stage.clientWidth || 360, 1);
    const h = Math.max(stage.clientHeight || 280, 1);
    ctx.fillStyle = preset.bg || '#eef2f3';
    ctx.fillRect(0, 0, w, h);

    const img = getActiveImage();
    if (!img) return;

    const ir = img.naturalWidth / img.naturalHeight;
    const vr = w / h;
    // Use contain-fit on portrait mobile stages or explicit contain image presets
    // so zero teeth/anatomy get cropped off the left/right edges!
    const useContain = (preset.type === 'image' && preset.contain) || vr < 1.15;

    let dw, dh;
    if (useContain) {
      const pad = preset.type === 'image' ? 0.94 : 0.98;
      if (vr > ir) {
        dh = h * pad;
        dw = dh * ir;
      } else {
        dw = w * pad;
        dh = dw / ir;
      }
    } else {
      if (vr > ir) {
        dw = w;
        dh = w / ir;
      } else {
        dh = h;
        dw = h * ir;
      }
    }

    ctx.save();
    ctx.translate(w * 0.5 + panX, h * 0.5 + panY);
    ctx.scale(zoom, zoom);
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(now) {
    if (!isOpen) return;
    rafId = requestAnimationFrame(loop);
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;
    const k = 1 - Math.exp(-11.0 * dt);

    currentFrame += (targetFrame - currentFrame) * k;
    zoom += (targetZoom - zoom) * k;
    panX += (targetPanX - panX) * k;
    panY += (targetPanY - panY) * k;
    draw();
  }

  function resetView() {
    targetZoom = 1;
    targetPanX = 0;
    targetPanY = 0;
    if (preset.type === 'scrub') {
      targetFrame = Math.round((preset.startFrac ?? 0) * Math.max(0, preset.count - 1));
    }
  }

  function setSheetCollapsed(collapsed) {
    sheetCollapsed = collapsed;
    modalCard?.classList.toggle('is-sheet-collapsed', collapsed);
    if (sheetHandle) {
      sheetHandle.setAttribute('aria-expanded', String(!collapsed));
    }
    // Re-fit canvas smoothly while bottom sheet animates
    window.setTimeout(resize, 160);
    window.setTimeout(resize, 340);
  }

  function open(key) {
    preset = EXAMINE_PRESETS[key] || EXAMINE_PRESETS.teeth;

    kickerEl.textContent = preset.kicker;
    titleEl.textContent = preset.title;
    descEl.textContent = isMobileLayout()
      ? preset.desc.replace(/Move your cursor left to right/i, 'Drag your finger left to right')
      : preset.desc;
    teethEl.textContent = preset.teeth;
    if (hintEl) hintEl.textContent = isMobileLayout() ? (preset.touchHint || preset.hint) : (preset.hint || '');
    if (stageHintText) {
      stageHintText.textContent = isMobileLayout()
        ? (preset.touchHint || 'Drag to rotate · Pinch to zoom')
        : (preset.type === 'image' ? 'Drag to pan · Scroll to zoom' : 'Hover or drag to rotate · Scroll to zoom');
    }
    stage.style.background = preset.bg || '#eef2f3';
    if (modalCard) modalCard.style.background = isMobileLayout() ? (preset.bg || '#eef2f3') : '';
    stage.classList.remove('is-interacted');
    if (infoPanel) infoPanel.style.transform = '';
    setSheetCollapsed(false);

    zoom = 1;
    targetZoom = 1;
    panX = 0;
    panY = 0;
    targetPanX = 0;
    targetPanY = 0;
    pointers.clear();
    primaryId = null;
    mode = 'none';

    if (preset.type === 'scrub') {
      const startIdx = Math.round((preset.startFrac ?? 0) * Math.max(0, preset.count - 1));
      currentFrame = startIdx;
      targetFrame = startIdx;
      loadScrub(preset.folder, preset.count, startIdx);
    } else {
      currentFrame = 0;
      targetFrame = 0;
      loadSingleImage(preset.src);
    }

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    isOpen = true;
    lastTs = performance.now();

    resize();
    window.requestAnimationFrame(resize);
    loop(lastTs);
  }

  function close() {
    isOpen = false;
    cancelAnimationFrame(rafId);
    pointers.clear();
    primaryId = null;
    mode = 'none';
    if (infoPanel) infoPanel.style.transform = '';
    if (modalCard) modalCard.style.background = '';
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('modal-open');
    document.body.style.overflow = '';
  }

  // Bind every clickable card across the landing page (ignoring accidental scrubs!)
  document.querySelectorAll('[data-examine]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (el.dataset.didScrub === '1') {
        e.preventDefault();
        e.stopPropagation();
        delete el.dataset.didScrub;
        return;
      }
      open(el.getAttribute('data-examine'));
    });
  });

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', close);
  });
  resetBtn?.addEventListener('click', () => {
    markStageInteracted();
    resetView();
  });

  // Mobile bottom-sheet handle: tap toggles compact/expanded; swipe down dismisses
  if (sheetHandle && infoPanel) {
    sheetHandle.addEventListener('click', () => {
      if (sheetMoved) {
        sheetMoved = false;
        return;
      }
      if (!isMobileLayout()) return;
      setSheetCollapsed(!sheetCollapsed);
    });

    sheetHandle.addEventListener('pointerdown', (e) => {
      if (!isMobileLayout()) return;
      sheetDragActive = true;
      sheetMoved = false;
      sheetStartY = e.clientY;
      sheetDeltaY = 0;
      try { sheetHandle.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });

    sheetHandle.addEventListener('pointermove', (e) => {
      if (!sheetDragActive) return;
      sheetDeltaY = e.clientY - sheetStartY;
      if (Math.abs(sheetDeltaY) > 6) sheetMoved = true;
      if (sheetDeltaY > 0) {
        infoPanel.style.transition = 'none';
        infoPanel.style.transform = `translateY(${Math.min(sheetDeltaY, 220)}px)`;
      }
    });

    const endSheetDrag = (e) => {
      if (!sheetDragActive) return;
      sheetDragActive = false;
      try { sheetHandle.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      infoPanel.style.transition = '';
      infoPanel.style.transform = '';

      if (sheetDeltaY > 110) {
        if (sheetCollapsed) {
          close();
        } else {
          setSheetCollapsed(true);
        }
      } else if (sheetDeltaY < -45 && sheetCollapsed) {
        setSheetCollapsed(false);
      }
      sheetDeltaY = 0;
    };

    sheetHandle.addEventListener('pointerup', endSheetDrag);
    sheetHandle.addEventListener('pointercancel', endSheetDrag);
  }

  // Unified stage Pointer + Pinch controls
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    markStageInteracted();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    try { stage.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }

    if (pointers.size === 2) {
      mode = 'pinch';
      pinchStartDist = Math.max(getPinchDistance(), 1);
      pinchStartZoom = targetZoom;
      return;
    }

    if (pointers.size === 1) {
      primaryId = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
      dragStartFrame = targetFrame;
      dragStartPanX = targetPanX;
      dragStartPanY = targetPanY;
      mode = (targetZoom > 1.05 || preset.type === 'image') ? 'pan' : 'scrub';
    }
  });

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    }

    if (mode === 'pinch' && pointers.size >= 2) {
      const dist = Math.max(getPinchDistance(), 1);
      targetZoom = Math.max(1, Math.min(3.0, pinchStartZoom * (dist / pinchStartDist)));
      const clamped = clampPan(targetPanX, targetPanY, targetZoom);
      targetPanX = clamped.x;
      targetPanY = clamped.y;
      return;
    }

    if (primaryId === e.pointerId && (mode === 'pan' || mode === 'scrub')) {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (mode === 'pan') {
        const clamped = clampPan(dragStartPanX + dx, dragStartPanY + dy, targetZoom);
        targetPanX = clamped.x;
        targetPanY = clamped.y;
      } else if (preset.type === 'scrub') {
        const df = (dx / Math.max(r.width * 0.7, 210)) * (preset.count - 1);
        targetFrame = Math.max(0, Math.min(preset.count - 1, dragStartFrame + df));
      }
      return;
    }

    // Desktop hover scrubbing ONLY (never jump frames on touch!)
    if (e.pointerType === 'mouse' && pointers.size === 0 && preset.type === 'scrub' && targetZoom <= 1.05) {
      const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(r.width, 1)));
      targetFrame = frac * (preset.count - 1);
    }
  });

  function finishStagePointer(e, canceled) {
    pointers.delete(e.pointerId);
    try { stage.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }

    if (pointers.size === 0) {
      const moved = Math.hypot(e.clientX - sx, e.clientY - sy);
      const wasQuickTap = !canceled && e.pointerType !== 'mouse' && moved < 10 && mode !== 'pinch';
      mode = 'none';
      primaryId = null;

      if (wasQuickTap) {
        const now = performance.now();
        if (now - lastTapTs < 280) {
          // Double-tap resets zoom smoothly on mobile
          lastTapTs = 0;
          resetView();
        } else {
          lastTapTs = now;
        }
      }
    } else if (mode === 'pinch' && pointers.size === 1) {
      const rem = Array.from(pointers.entries())[0];
      primaryId = rem[0];
      sx = rem[1].x;
      sy = rem[1].y;
      dragStartPanX = targetPanX;
      dragStartPanY = targetPanY;
      dragStartFrame = targetFrame;
      mode = targetZoom > 1.05 || preset.type === 'image' ? 'pan' : 'scrub';
    }
  }

  stage.addEventListener('pointerup', (e) => finishStagePointer(e, false));
  stage.addEventListener('pointercancel', (e) => finishStagePointer(e, true));

  // Prevent browser bounce/zoom conflicts inside modal canvas
  stage.addEventListener(
    'touchmove',
    (e) => {
      if (e.cancelable) e.preventDefault();
    },
    { passive: false }
  );

  // Desktop mouse wheel zoom
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      markStageInteracted();
      targetZoom = Math.max(1, Math.min(2.6, targetZoom - e.deltaY * 0.002));
      const clamped = clampPan(targetPanX, targetPanY, targetZoom);
      targetPanX = clamped.x;
      targetPanY = clamped.y;
    },
    { passive: false }
  );

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      if (isOpen) resize();
    }).observe(stage);
  }
  window.addEventListener('resize', () => {
    if (isOpen) resize();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) close();
  });

  // Optional URL deep-link (?open=teeth|sensitivity|cavity|gums|skull|front|back|...)
  const openParam = new URLSearchParams(window.location.search).get('open');
  if (openParam && EXAMINE_PRESETS[openParam]) {
    open(openParam);
  }
}
