import * as THREE from 'three';

// =========================================================================
// PROCEDURAL STUDIO SOFTBOX HDRI & HIGH-RESOLUTION PBR DENTAL TEXTURES
// Produces luxury porcelain specular rolls, stippled healthy gingiva,
// dentinal tubules, pitted caries, and organic trabecular alveolar bone.
// =========================================================================

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

// Seeded PRNG for deterministic realistic organic textures
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Custom Hollywood product-studio softbox environment for glossy dental enamel.
 * Negative-fill dark walls give rich sculpture contrast; overhead & rim softboxes
 * paint crisp curved porcelain reflections across every single tooth surface.
 */
export function createStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x06080d);

  const addPanel = (w, h, pos, rot, color, intensity = 1) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(color).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    if (rot) mesh.rotation.z += rot;
    envScene.add(mesh);
  };

  // Bright clean dental studio softboxes (calibrated for crisp pearl-white enamel on turquoise studio!)
  addPanel(26, 10, [0, 16, 8], 0, 0xffffff, 1.55);
  addPanel(8, 20, [15, 7, 13], 0.15, 0xfff8f0, 1.65);
  // Subtle turquoise bounce rim matching the studio backdrop!
  addPanel(8, 24, [-16, 2, 4], -0.1, 0x7ef2ee, 1.25);
  addPanel(28, 6, [0, 12, -16], 0, 0xe8faff, 1.40);
  addPanel(10, 12, [18, -2, -12], 0, 0xffe0e4, 0.85);
  // Clean turquoise floor bounce (just like Reference Image 1!)
  addPanel(30, 18, [0, -16, 6], 0, 0x45cfcb, 0.95);
  addPanel(1.8, 1.8, [8, 10, 18], 0, 0xffffff, 2.4);
  addPanel(1.4, 1.4, [-9, 11, 15], 0, 0xe8ffff, 1.9);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();
  return rt;
}

/**
 * Porcelain human enamel texture: delicate ivory cervical warmth fading to
 * bright translucent pearl, plus subtle horizontal perikymata micro-lines.
 */
export function createEnamelTextures() {
  const size = 512;
  const rand = mulberry32(101);

  const colC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);

  const grad = colC.ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#eef2f5'); // clean healthy pearl-white enamel (Reference Image 1)
  grad.addColorStop(0.4, '#f7f9fb');
  grad.addColorStop(0.85, '#fcfdfe');
  grad.addColorStop(1.0, '#e8f0f4');
  colC.ctx.fillStyle = grad;
  colC.ctx.fillRect(0, 0, size, size);

  bumpC.ctx.fillStyle = '#808080';
  bumpC.ctx.fillRect(0, 0, size, size);
  roughC.ctx.fillStyle = '#242424';
  roughC.ctx.fillRect(0, 0, size, size);

  // Subtle horizontal perikymata growth ripples
  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.22) * 0.5 + 0.5;
    const alpha = 0.03 + wave * 0.035;
    colC.ctx.fillStyle = `rgba(218, 208, 190, ${alpha})`;
    colC.ctx.fillRect(0, y, size, 1);

    const b = Math.round(120 + wave * 18 + (rand() - 0.5) * 6);
    bumpC.ctx.fillStyle = `rgb(${b},${b},${b})`;
    bumpC.ctx.fillRect(0, y, size, 1);
  }

  // Ultra-subtle organic tonal speckle so zoom-in never looks sterile
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.4;
    const v = 23 + Math.round(rand() * 20);
    roughC.ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    roughC.ctx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(colC.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpC.canvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughC.canvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

/**
 * Healthy stippled gingival tissue texture (orange-peel micro-stippling +
 * soft vascular coral-to-deep-rose shading).
 */
export function createGumTextures() {
  const size = 512;
  const rand = mulberry32(202);

  const colC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);

  const grad = colC.ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#d8707a');
  grad.addColorStop(0.5, '#ea8c95');
  grad.addColorStop(1.0, '#f4a4ab');
  colC.ctx.fillStyle = grad;
  colC.ctx.fillRect(0, 0, size, size);

  bumpC.ctx.fillStyle = '#808080';
  bumpC.ctx.fillRect(0, 0, size, size);

  // Fine capillary micro-veins
  for (let i = 0; i < 28; i++) {
    colC.ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    colC.ctx.moveTo(x, y);
    for (let s = 0; s < 7; s++) {
      x += (rand() - 0.5) * 48;
      y += (rand() - 0.5) * 48;
      colC.ctx.lineTo(x, y);
    }
    colC.ctx.strokeStyle = `rgba(128, 28, 42, ${0.10 + rand() * 0.12})`;
    colC.ctx.lineWidth = 0.8 + rand() * 1.4;
    colC.ctx.stroke();
  }

  // Healthy gingival stippling dimples
  for (let i = 0; i < 5500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.0 + rand() * 1.8;
    const shade = Math.round(92 + rand() * 68);
    bumpC.ctx.fillStyle = `rgba(${shade},${shade},${shade},0.48)`;
    bumpC.ctx.beginPath();
    bumpC.ctx.arc(x, y, r, 0, Math.PI * 2);
    bumpC.ctx.fill();

    const tone = rand() > 0.5 ? 'rgba(242,148,154,0.08)' : 'rgba(130,36,48,0.08)';
    colC.ctx.fillStyle = tone;
    colC.ctx.beginPath();
    colC.ctx.arc(x, y, r * 1.15, 0, Math.PI * 2);
    colC.ctx.fill();
  }

  const map = new THREE.CanvasTexture(colC.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);

  const bumpMap = new THREE.CanvasTexture(bumpC.canvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  return { map, bumpMap };
}

/**
 * Radial striated dentin tubule texture matching Reference Image 2!
 */
export function createDentinTextures() {
  const size = 512;
  const rand = mulberry32(303);
  const colC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);

  colC.ctx.fillStyle = '#dec995';
  colC.ctx.fillRect(0, 0, size, size);
  bumpC.ctx.fillStyle = '#808080';
  bumpC.ctx.fillRect(0, 0, size, size);

  // Fine radial dentinal tubules fanning upward/outward like Reference Image 2
  const cx = size * 0.5;
  const cy = size * 0.72;
  for (let i = 0; i < 240; i++) {
    const a = -Math.PI * 1.1 + (i / 240) * Math.PI * 1.2 + (rand() - 0.5) * 0.015;
    colC.ctx.beginPath();
    colC.ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    colC.ctx.lineTo(cx + Math.cos(a) * size * 0.9, cy + Math.sin(a) * size * 0.9);
    colC.ctx.strokeStyle = i % 2 === 0 ? 'rgba(138, 108, 56, 0.28)' : 'rgba(248, 236, 198, 0.22)';
    colC.ctx.lineWidth = 1.1;
    colC.ctx.stroke();

    bumpC.ctx.beginPath();
    bumpC.ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    bumpC.ctx.lineTo(cx + Math.cos(a) * size * 0.9, cy + Math.sin(a) * size * 0.9);
    bumpC.ctx.strokeStyle = i % 2 === 0 ? 'rgba(72,72,72,0.5)' : 'rgba(192,192,192,0.4)';
    bumpC.ctx.lineWidth = 1.2;
    bumpC.ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colC.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpC.canvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, bumpMap };
}

/**
 * Spongy trabecular alveolar bone texture matching Reference Image 2!
 * Crisp organic porous marrow cavities inside warm cream-ivory bone matrix.
 */
export function createBoneTextures() {
  const size = 512;
  const rand = mulberry32(404);
  const colC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);

  colC.ctx.fillStyle = '#e5d4be';
  colC.ctx.fillRect(0, 0, size, size);
  bumpC.ctx.fillStyle = '#c8c8c8';
  bumpC.ctx.fillRect(0, 0, size, size);

  // Authentic organic trabecular marrow pores (like Reference Image 2!)
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 5 + rand() * 11;
    const ry = 3 + rand() * 7;
    const rot = rand() * Math.PI;

    colC.ctx.save();
    colC.ctx.translate(x, y);
    colC.ctx.rotate(rot);
    colC.ctx.fillStyle = 'rgba(136, 92, 82, 0.56)';
    colC.ctx.beginPath();
    colC.ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    colC.ctx.fill();
    colC.ctx.strokeStyle = 'rgba(182, 146, 128, 0.38)';
    colC.ctx.lineWidth = 1.6;
    colC.ctx.stroke();
    colC.ctx.restore();

    bumpC.ctx.save();
    bumpC.ctx.translate(x, y);
    bumpC.ctx.rotate(rot);
    bumpC.ctx.fillStyle = 'rgba(35, 35, 35, 0.85)';
    bumpC.ctx.beginPath();
    bumpC.ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    bumpC.ctx.fill();
    bumpC.ctx.restore();
  }

  const map = new THREE.CanvasTexture(colC.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.2, 1.2);

  const bumpMap = new THREE.CanvasTexture(bumpC.canvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.2, 1.2);

  return { map, bumpMap };
}

/**
 * Dark pitted caries/cavity lesion texture.
 */
export function createCavityTextures() {
  const size = 256;
  const rand = mulberry32(505);
  const colC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);

  colC.ctx.fillStyle = '#24120c';
  colC.ctx.fillRect(0, 0, size, size);
  bumpC.ctx.fillStyle = '#808080';
  bumpC.ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.5;
    colC.ctx.fillStyle = rand() > 0.5 ? 'rgba(66,30,16,0.35)' : 'rgba(12,5,3,0.48)';
    colC.ctx.beginPath();
    colC.ctx.arc(x, y, r, 0, Math.PI * 2);
    colC.ctx.fill();

    const bv = rand() > 0.5 ? 55 : 190;
    bumpC.ctx.fillStyle = `rgba(${bv},${bv},${bv},0.48)`;
    bumpC.ctx.beginPath();
    bumpC.ctx.arc(x, y, r, 0, Math.PI * 2);
    bumpC.ctx.fill();
  }

  const map = new THREE.CanvasTexture(colC.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpC.canvas);
  return { map, bumpMap };
}

/**
 * Rich crimson-pink pulp chamber texture with delicate branching red & blue
 * capillary micro-vessels matching NEW Reference Image 2!
 */
export function createPulpVesselsTexture() {
  const size = 512;
  const rand = mulberry32(606);
  const { canvas, ctx } = makeCanvas(size, size);

  const grad = ctx.createRadialGradient(size * 0.5, size * 0.42, 18, size * 0.5, size * 0.5, size * 0.65);
  grad.addColorStop(0.0, '#d9485a');
  grad.addColorStop(0.55, '#c43245');
  grad.addColorStop(1.0, '#9e2234');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const drawBranch = (x, y, angle, len, width, depth, color) => {
    if (depth <= 0 || len < 6) return;
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      (x + x2) * 0.5 + (rand() - 0.5) * 12,
      (y + y2) * 0.5 + (rand() - 0.5) * 12,
      x2,
      y2
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();

    const branches = depth >= 3 ? 2 : rand() > 0.35 ? 2 : 1;
    for (let i = 0; i < branches; i++) {
      const spread = (i === 0 ? -1 : 1) * (0.28 + rand() * 0.35);
      drawBranch(x2, y2, angle + spread, len * (0.68 + rand() * 0.14), width * 0.68, depth - 1, color);
    }
  };

  // Delicate branching red arterioles & blue venules rising from both canals!
  drawBranch(size * 0.36, size * 0.92, -Math.PI * 0.52, 86, 5.2, 5, 'rgba(218, 28, 36, 0.90)');
  drawBranch(size * 0.64, size * 0.92, -Math.PI * 0.48, 86, 5.2, 5, 'rgba(218, 28, 36, 0.90)');
  drawBranch(size * 0.38, size * 0.92, -Math.PI * 0.55, 82, 4.6, 5, 'rgba(30, 74, 184, 0.85)');
  drawBranch(size * 0.62, size * 0.92, -Math.PI * 0.45, 82, 4.6, 5, 'rgba(30, 74, 184, 0.85)');

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map };
}
