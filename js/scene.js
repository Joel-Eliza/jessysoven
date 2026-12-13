import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBrownieStack } from './models/brownie.js';
import { createCookie } from './models/cookie.js';
import { createGrains } from './models/grains.js';
import { createJaggery } from './models/jaggery.js';
import { createCake } from './models/cake.js';
import { createGiftBox } from './models/box.js';

const canvas = document.querySelector('#stage');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = window.matchMedia('(max-width: 767px)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.45 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !mobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x160c08, 0.055);
const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.35, 7.2);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const key = new THREE.DirectionalLight(0xffc98a, 3.5);
key.position.set(3.4, 4.2, 2.5);
key.castShadow = !mobile;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 14;
const fill = new THREE.HemisphereLight(0xffefe0, 0x251008, 1.2);
const amber = new THREE.PointLight(0xc8893a, 2, 8);
amber.position.set(-2.5, 1.2, 2.4);
const rim = new THREE.DirectionalLight(0xfff1d6, 2.4);
rim.position.set(-3.8, 2.1, -2.6);
scene.add(key, fill, amber, rim);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.18 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.05;
floor.receiveShadow = true;
scene.add(floor);

const objects = {
  brownie: createBrownieStack(),
  grains: createGrains(mobile ? 700 : 1800),
  cookie: createCookie(),
  jaggery: createJaggery(),
  cake: createCake(),
  box: createGiftBox()
};
Object.entries(objects).forEach(([name, obj]) => {
  obj.visible = name === 'brownie';
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = child.castShadow ?? true;
      child.receiveShadow = child.receiveShadow ?? true;
    }
  });
  scene.add(obj);
});

const state = { chapter: 'hero', progress: 0, targetX: 0, targetY: 0 };
const layouts = {
  hero: { obj: 'brownie', pos: [1.45, -0.08, 0], scale: 1.28, cam: [0, 0.35, 6.7] },
  grain: { obj: ['grains', 'cookie'], pos: [1.35, -0.02, 0], scale: 1.18, cam: [0.1, 0.25, 6.7] },
  jaggery: { obj: 'jaggery', pos: [-1.45, 0.02, 0], scale: 1.6, cam: [0, 0.25, 6.5] },
  brownie: { obj: 'brownie', pos: [1.48, 0.04, 0], scale: 1.48, cam: [0.18, 0.22, 5.75] },
  cake: { obj: 'cake', pos: [1.42, -0.05, 0], scale: 1.44, cam: [0, 0.25, 6.35] },
  box: { obj: 'box', pos: [-1.52, 0, 0], scale: 1.42, cam: [0, 0.28, 6.65] },
  menu: { obj: 'box', pos: [0, -0.2, -2], scale: 0.8, cam: [0, 0.2, 7.4] }
};
if (mobile) {
  Object.values(layouts).forEach((layout) => {
    layout.pos = [layout.pos[0] * 0.22, 0.1, -1.35];
    layout.scale *= 0.62;
    layout.cam = [0, 0.28, 7.6];
  });
}

function setVisible(chapter) {
  Object.values(objects).forEach((o) => { o.userData.targetOpacity = 0; });
  const names = [].concat(layouts[chapter]?.obj || 'brownie');
  names.forEach((name) => { objects[name].visible = true; objects[name].userData.targetOpacity = 1; });
}

window.MaisonScene = {
  setChapter(chapter, progress = 0) {
    state.chapter = layouts[chapter] ? chapter : 'menu';
    state.progress = progress;
    setVisible(state.chapter);
  },
  setProgress(progress) { state.progress = progress; }
};

window.addEventListener('pointermove', (event) => {
  state.targetX = (event.clientX / window.innerWidth - 0.5) * 0.18;
  state.targetY = (event.clientY / window.innerHeight - 0.5) * -0.12;
}, { passive: true });
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let running = true;
document.addEventListener('visibilitychange', () => { running = document.visibilityState === 'visible'; if (running) renderer.setAnimationLoop(loop); });
const clock = new THREE.Clock();
function loop() {
  if (!running) return;
  const t = clock.getElapsedTime();
  const layout = layouts[state.chapter] || layouts.hero;
  for (const [name, obj] of Object.entries(objects)) {
    const targetOpacity = obj.userData.targetOpacity ?? (obj.visible ? 1 : 0);
    obj.userData.opacity = THREE.MathUtils.lerp(obj.userData.opacity ?? targetOpacity, targetOpacity, 0.09);
    obj.visible = obj.userData.opacity > 0.025 || targetOpacity > 0;
    obj.traverse((child) => {
      if (child.material) {
        child.material.transparent = obj.userData.opacity < 0.99;
        child.material.opacity = obj.userData.opacity;
      }
    });
    if (!obj.visible) continue;
    const active = [].concat(layout.obj).includes(name);
    if (!active) continue;
    obj.position.lerp(new THREE.Vector3(...layout.pos), 0.08);
    obj.scale.lerp(new THREE.Vector3(layout.scale, layout.scale, layout.scale), 0.08);
    obj.userData.animate?.(t, reduced ? 0.55 : state.progress);
  }
  camera.position.lerp(new THREE.Vector3(layout.cam[0] + state.targetX, layout.cam[1] + state.targetY, layout.cam[2]), 0.055);
  camera.lookAt(0, 0.05, 0);
  key.position.x = Math.sin(t * 0.25) * 2.2 + 2.2;
  amber.intensity = 1.6 + Math.sin(t * 0.4) * 0.45;
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(loop);
