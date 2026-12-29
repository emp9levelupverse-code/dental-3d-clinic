// =========================================================================
// PHOTOREALISTIC INTERACTIVE EXAMINE MODAL (ZERO TOY 3D MODELS!)
// Uses ONLY the user's real uploaded videos & high-res clinical images:
//   • Video-scrub presets -> smooth frame-by-frame cursor scrubbing, drag,
//     scroll-wheel zoom (up to 2.6×), and Reset button
//   • Photo-inspect presets -> ultra-crisp high-res pan & zoom inspection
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
  },
  'side-upper': {
    kicker: 'Zone View · Maxillary Side',
    title: 'Side Upper',
    desc: 'Upper canines and premolars framing the lateral arch—rotate the jaw right or left to inspect cusp alignment closely.',
    teeth: 'Maxillary Canines (#6, #11) & Premolars (#4, #5, #12, #13)',
    type: 'scrub',
    folder: '/frames_teeth_clean/',
    count: 93,
    startFrac: 0.14,
    bg: '#eaf1f3',
    hint: 'Move cursor or drag left ↔ right to rotate · Scroll to zoom',
  },
  'side-lower': {
    kicker: 'Zone View · Mandibular Side',
    title: 'Side Lower',
    desc: 'Lower canines and premolars interlocking against the upper arch to distribute chewing forces evenly across both jaws.',
    teeth: 'Mandibular Canines (#22, #27) & Premolars (#20, #21, #28, #29)',
    type: 'scrub',
    folder: '/frames_teeth_clean/',
    count: 93,
    startFrac: 0.86,
    bg: '#eaf1f3',
    hint: 'Move cursor or drag left ↔ right to rotate · Scroll to zoom',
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
  },
  'front-up': {
    kicker: 'Maxillary Arch',
    title: 'Front Up',
    desc: 'Upper anterior smile arch highlighting central incisors, lateral incisors, and canines sitting cleanly beneath healthy scalloped gums.',
    teeth: 'Upper Anterior #6–#11',
    type: 'image',
    src: '/images/clean_front_up.webp',
    bg: '#e5ecef',
    contain: true,
    hint: 'Scroll to zoom · Drag to inspect upper smile line',
  },
  'front-back': {
    kicker: 'Lingual View',
    title: 'Front Back',
    desc: 'Open-arch inner view exposing the lingual surfaces behind the front teeth and lower row—key region for plaque and tartar checks.',
    teeth: 'Lingual Surfaces · Cingulum · Inner Gumline',
    type: 'image',
    src: '/images/clean_front_back.webp',
    bg: '#e5ecef',
    contain: true,
    hint: 'Scroll to zoom · Drag to inspect inner biting surfaces',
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
  },
};

export function initExamineModal() {
  const modal = document.getElementById('examine-modal');
  const canvas = document.getElementById('modal-canvas');
  const stage = canvas?.parentElement;
  const kickerEl = document.getElementById('modal-kicker');
  const titleEl = document.getElementById('modal-title');
  const descEl = document.getElementById('modal-desc');
  const teethEl = document.getElementById('modal-teeth');
  const hintEl = modal?.querySelector('.modal-hint');
  const resetBtn = document.getElementById('modal-reset');

  if (!modal || !canvas || !stage) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  const cache = new Map(); // folder/src -> { frames: Image[], loaded: boolean[] }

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

  let isDrag = false;
  let sx = 0;
  let sy = 0;
  let dragStartFrame = 0;
  let dragStartPanX = 0;
  let dragStartPanY = 0;

  function loadScrub(folder, count, startIdx) {
    const key = folder;
    if (cache.has(key)) return cache.get(key);

    const entry = {
      frames: new Array(count),
      loaded: new Array(count).fill(false),
    };
    cache.set(key, entry);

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
      for (let k = 0; k < 8 && cursor < order.length; k++) {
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
    const w = stage.clientWidth || 680;
    const h = Math.max(stage.clientHeight || 510, 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    const w = stage.clientWidth || 680;
    const h = Math.max(stage.clientHeight || 510, 1);
    ctx.fillStyle = preset.bg || '#eef2f3';
    ctx.fillRect(0, 0, w, h);

    const img = getActiveImage();
    if (!img) return;

    const ir = img.naturalWidth / img.naturalHeight;
    const vr = w / h;
    const useContain = preset.type === 'image' && preset.contain;

    let dw, dh;
    if (useContain) {
      if (vr > ir) {
        dh = h * 0.94;
        dw = dh * ir;
      } else {
        dw = w * 0.94;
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
    const k = 1 - Math.exp(-10.5 * dt);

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

  function open(key) {
    preset = EXAMINE_PRESETS[key] || EXAMINE_PRESETS.teeth;

    kickerEl.textContent = preset.kicker;
    titleEl.textContent = preset.title;
    descEl.textContent = preset.desc;
    teethEl.textContent = preset.teeth;
    if (hintEl) hintEl.textContent = preset.hint || '';
    stage.style.background = preset.bg || '#eef2f3';

    zoom = 1;
    targetZoom = 1;
    panX = 0;
    panY = 0;
    targetPanX = 0;
    targetPanY = 0;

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
    document.body.style.overflow = 'hidden';
    isOpen = true;
    lastTs = performance.now();

    resize();
    loop(lastTs);
  }

  function close() {
    isOpen = false;
    cancelAnimationFrame(rafId);
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Bind every clickable card across the landing page
  document.querySelectorAll('[data-examine]').forEach((el) => {
    el.addEventListener('click', () => open(el.getAttribute('data-examine')));
  });
  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', close);
  });
  resetBtn?.addEventListener('click', resetView);

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    if (isDrag) {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (targetZoom > 1.05 || preset.type === 'image') {
        targetPanX = Math.max(-280, Math.min(280, dragStartPanX + dx));
        targetPanY = Math.max(-220, Math.min(220, dragStartPanY + dy));
      } else if (preset.type === 'scrub') {
        const df = (dx / Math.max(r.width * 0.72, 260)) * (preset.count - 1);
        targetFrame = Math.max(0, Math.min(preset.count - 1, dragStartFrame + df));
      }
      return;
    }

    // Hovering smoothly scrubs video frames left -> right!
    if (preset.type === 'scrub' && targetZoom <= 1.05) {
      const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      targetFrame = frac * (preset.count - 1);
    }
  });

  stage.addEventListener('pointerdown', (e) => {
    isDrag = true;
    sx = e.clientX;
    sy = e.clientY;
    dragStartFrame = targetFrame;
    dragStartPanX = targetPanX;
    dragStartPanY = targetPanY;
  });

  window.addEventListener('pointerup', () => {
    isDrag = false;
  });

  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      targetZoom = Math.max(1, Math.min(2.6, targetZoom - e.deltaY * 0.002));
      if (targetZoom <= 1.02) {
        targetPanX = 0;
        targetPanY = 0;
      }
    },
    { passive: false }
  );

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
