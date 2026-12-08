import * as THREE from 'three';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfbe4ec);
scene.fog = new THREE.Fog(0xfbe4ec, 8, 16);

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);

// Işıklar
scene.add(new THREE.HemisphereLight(0xffffff, 0xffd6e0, 1.1));
const sun = new THREE.DirectionalLight(0xfff1e0, 2.2);
sun.position.set(3, 6, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -3; sun.shadow.camera.right = 3;
sun.shadow.camera.top = 3; sun.shadow.camera.bottom = -3;
scene.add(sun);

// Zemin
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(4, 48),
  new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Geçici hayvan (Aşama 2'de GLB modeliyle değişecek)
function mat(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
}
function ball(r, color, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat(color));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  return m;
}

const pet = new THREE.Group();
const FUR = 0xf4c58a, LIGHT = 0xfff0dc;

const body = ball(0.8, FUR, 0, 0.8, 0, 1, 0.9, 1.1);
const head = ball(0.65, FUR, 0, 1.85, 0.1);
const belly = ball(0.5, LIGHT, 0, 0.75, 0.55, 1, 0.9, 0.5);
const muzzle = ball(0.25, LIGHT, 0, 1.72, 0.65, 1.2, 0.8, 0.8);
const nose = ball(0.07, 0x7a4a4a, 0, 1.8, 0.88);
const earL = ball(0.22, FUR, -0.45, 2.4, 0, 0.8, 1.3, 0.6);
const earR = ball(0.22, FUR, 0.45, 2.4, 0, 0.8, 1.3, 0.6);
const tail = ball(0.2, FUR, 0, 0.9, -1.0, 0.8, 0.8, 1.4);
const pawL = ball(0.2, LIGHT, -0.4, 0.2, 0.55, 1, 0.7, 1.2);
const pawR = ball(0.2, LIGHT, 0.4, 0.2, 0.55, 1, 0.7, 1.2);

const eyeL = ball(0.12, 0x2b1d1d, -0.25, 1.95, 0.55);
const eyeR = ball(0.12, 0x2b1d1d, 0.25, 1.95, 0.55);
const shineL = ball(0.04, 0xffffff, -0.22, 1.99, 0.65);
const shineR = ball(0.04, 0xffffff, 0.28, 1.99, 0.65);
shineL.castShadow = shineR.castShadow = false;

const cheekL = ball(0.1, 0xffa7b8, -0.45, 1.75, 0.5, 1, 0.6, 0.4);
const cheekR = ball(0.1, 0xffa7b8, 0.45, 1.75, 0.5, 1, 0.6, 0.4);
cheekL.castShadow = cheekR.castShadow = false;

const headGroup = new THREE.Group();
headGroup.add(head, muzzle, nose, earL, earR, eyeL, eyeR, shineL, shineR, cheekL, cheekR);
pet.add(body, belly, tail, pawL, pawR, headGroup);
scene.add(pet);

// Dokunma
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let happy = 0;

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObject(pet, true).length > 0) happy = 1.4;
});

// Boyutlandırma
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.set(0, 2.2, camera.aspect < 0.7 ? 8.2 : 6);
  camera.lookAt(0, 1.2, 0);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// Döngü
const clock = new THREE.Clock();
let blink = 0, nextBlink = 2;

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Nefes alma
  const breath = Math.sin(t * 2) * 0.02;
  body.scale.y = 0.9 + breath;
  headGroup.position.y = breath * 1.5;
  tail.rotation.y = Math.sin(t * (happy > 0 ? 14 : 3)) * 0.5;

  // Göz kırpma
  nextBlink -= dt;
  if (nextBlink <= 0) { blink = 0.15; nextBlink = 2 + Math.random() * 3; }
  blink = Math.max(0, blink - dt);

  // Mutlu zıplama ve göz kapatma
  let jump = 0, eyeY = 1;
  if (happy > 0) {
    happy -= dt;
    jump = Math.abs(Math.sin(t * 9)) * 0.45;
    eyeY = 0.15;
  } else if (blink > 0) {
    eyeY = 0.1;
  }
  pet.position.y = jump;
  eyeL.scale.y = eyeR.scale.y = eyeY;
  shineL.visible = shineR.visible = eyeY > 0.5;

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();
