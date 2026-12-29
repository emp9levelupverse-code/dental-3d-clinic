import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createStudioEnvironment, createEnamelTextures } from './studioTextures.js';

// =========================================================================
// DEDICATED 3D TRANSLUCENT SKULL & NEUROVASCULAR MAP (BELOW HERO)
// Zero auto-rotation, zero blinking, silky cursor flow & drag orbit.
// =========================================================================
export function initSkullViewer(containerEl, canvasEl) {
  if (!containerEl || !canvasEl) return;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(containerEl.clientWidth, containerEl.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 230, 30, 256, 256, 360);
  g.addColorStop(0, '#f8fafb');
  g.addColorStop(0.55, '#eceff2');
  g.addColorStop(1, '#dce2e7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const bg = new THREE.CanvasTexture(c);
  bg.colorSpace = THREE.SRGBColorSpace;
  scene.background = bg;

  const camera = new THREE.PerspectiveCamera(
    32,
    containerEl.clientWidth / Math.max(containerEl.clientHeight, 1),
    0.1,
    500
  );
  camera.position.set(0, 4, 152);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.65;

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(48, 62, 76);
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xffffff, 0xcbd1d8, 0.92);
  scene.add(fillLight);

  const enamelTex = createEnamelTextures();
  const pivot = new THREE.Group();
  const scaleGroup = new THREE.Group();
  pivot.add(scaleGroup);
  scene.add(pivot);

  const loader = new GLTFLoader();
  loader.load('/models/skull_jaw_pro.glb', (gltf) => {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.sub(center);

    const scaleFactor = 76 / Math.max(size.x, size.y, size.z);
    scaleGroup.scale.setScalar(scaleFactor);
    scaleGroup.add(model);

    model.traverse((obj) => {
      if (!obj.isMesh) return;
      const tag = `${obj.name || ''} ${obj.parent?.name || ''} ${obj.material?.name || ''}`.toLowerCase();

      if (tag.includes('arter')) {
        obj.material = new THREE.MeshPhysicalMaterial({ color: 0xd42224, roughness: 0.28, clearcoat: 0.45 });
      } else if (tag.includes('vein')) {
        obj.material = new THREE.MeshPhysicalMaterial({ color: 0x3049a8, roughness: 0.30, clearcoat: 0.40 });
      } else if (tag.includes('nerve')) {
        obj.material = new THREE.MeshPhysicalMaterial({ color: 0xe6c820, roughness: 0.28, clearcoat: 0.42 });
      } else if (tag.includes('tooth')) {
        obj.material = new THREE.MeshPhysicalMaterial({
          map: enamelTex.map,
          color: 0xf4f1ea,
          roughness: 0.24,
          clearcoat: 0.42,
        });
      } else {
        obj.material = new THREE.MeshPhysicalMaterial({
          color: 0xe8e4dc,
          roughness: 0.50,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
      }
    });
  });

  let px = 0;
  let py = 0;
  let isDrag = false;
  let sx = 0;
  let sy = 0;
  let dragYaw = 0;
  let dragPitch = 0;
  let yaw = Math.PI + 0.44;
  let pitch = 0.08;

  containerEl.addEventListener('pointermove', (e) => {
    const r = containerEl.getBoundingClientRect();
    px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    if (isDrag) {
      dragYaw += (e.clientX - sx) * 0.008;
      dragPitch = Math.max(-0.7, Math.min(0.7, dragPitch + (e.clientY - sy) * 0.0055));
      sx = e.clientX;
      sy = e.clientY;
    }
  });
  containerEl.addEventListener('pointerdown', (e) => {
    isDrag = true;
    sx = e.clientX;
    sy = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    isDrag = false;
  });
  containerEl.addEventListener('dblclick', () => {
    dragYaw = 0;
    dragPitch = 0;
  });

  const onResize = () => {
    const w = containerEl.clientWidth;
    const h = Math.max(containerEl.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const k = 1 - Math.exp(-6.0 * dt);
    yaw = THREE.MathUtils.lerp(yaw, Math.PI + 0.44 + px * 0.85 + dragYaw, k);
    pitch = THREE.MathUtils.lerp(pitch, 0.08 + py * 0.30 + dragPitch, k);
    pivot.rotation.set(pitch, yaw, 0);
    renderer.render(scene, camera);
  }
  animate();
}
