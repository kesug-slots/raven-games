/* Optional on-demand 3D hamster renderer for GoldCoin. It stays idle unless Studio enables assets.use3D. */
let renderer = null, scene = null, camera = null, model = null, stage = null, image = null, observer = null;
let animationFrame = 0, pending = false, enabled = false;
const MODEL_URL = './goldcoin/assets/hamster-custom.glb';

async function enable() {
  if (enabled || pending || window.GoldCoinStudioConfig?.assets?.use3D !== true) return;
  pending = true;
  image = document.getElementById('hamster');
  stage = image?.closest('.hamster-stage');
  if (!image || !stage) { pending = false; return; }
  try {
    const head = await fetch(MODEL_URL, { method: 'HEAD', cache: 'no-store' });
    if (!head.ok) { pending = false; return; }
    const [{ Scene, PerspectiveCamera, WebGLRenderer, AmbientLight, DirectionalLight, Box3, Vector3, SRGBColorSpace, ACESFilmicToneMapping }, { GLTFLoader }] = await Promise.all([
      import('three'), import('three/addons/loaders/GLTFLoader.js')
    ]);
    if (window.GoldCoinStudioConfig?.assets?.use3D !== true || !stage.isConnected) { pending = false; return; }
    renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.className = 'gc-hamster-3d-canvas';
    renderer.domElement.setAttribute('aria-label', '3D-модель хомяка GoldCoin');
    scene = new Scene();
    camera = new PerspectiveCamera(35, 1, 0.1, 30);
    camera.position.set(0, 0.12, 4.1);
    scene.add(new AmbientLight(0xffe6c6, 2.0));
    const key = new DirectionalLight(0xffffff, 3.2); key.position.set(-3, 5, 6); scene.add(key);
    const fill = new DirectionalLight(0x9bc7ff, 1.15); fill.position.set(4, 1, 4); scene.add(fill);
    const rim = new DirectionalLight(0xffc56a, 2.1); rim.position.set(-2, 3, -4); scene.add(rim);
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_URL);
    model = gltf.scene;
    model.traverse(o => { if (o.isMesh) { o.frustumCulled = true; if (o.material) { o.material.roughness = Math.max(.45, o.material.roughness ?? .7); o.material.needsUpdate = true; } } });
    const box = new Box3().setFromObject(model);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    model.position.sub(center);
    model.scale.setScalar(2.55 / maxDim);
    scene.add(model);
    stage.appendChild(renderer.domElement);
    observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();
    image.style.visibility = 'hidden';
    stage.dataset.gc3dReady = '1';
    stage.addEventListener('pointerdown', tapPulse, { passive: true });
    enabled = true;
    pending = false;
  } catch (error) {
    console.info('GoldCoin 3D hamster fallback active:', error?.message || error);
    cleanup();
    pending = false;
  }
}
function resize() {
  if (!renderer || !stage || !camera) return;
  const rect = stage.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  renderer.render(scene, camera);
}
function tapPulse() {
  if (!enabled || !model || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cancelAnimationFrame(animationFrame);
  const start = performance.now();
  const base = model.scale.x;
  const tick = now => {
    const t = Math.min(1, (now - start) / 230);
    const pulse = 1 - Math.sin(Math.PI * t) * .045;
    model.scale.setScalar(base * pulse);
    renderer.render(scene, camera);
    if (t < 1) animationFrame = requestAnimationFrame(tick);
  };
  animationFrame = requestAnimationFrame(tick);
}
function cleanup() {
  cancelAnimationFrame(animationFrame);
  observer?.disconnect(); observer = null;
  stage?.removeEventListener('pointerdown', tapPulse);
  renderer?.domElement?.remove();
  renderer?.dispose(); renderer = null;
  if (image) image.style.visibility = '';
  if (stage) { delete stage.dataset.gc3dReady; delete stage.dataset.gc3dStarted; }
  scene = camera = model = null;
  enabled = false;
}
function disable() { cleanup(); pending = false; }
window.GoldCoinHamster3DRuntime = { enable, disable };
if (window.GoldCoinStudioConfig?.assets?.use3D === true) enable();
window.addEventListener('pagehide', disable, { once: true });
