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

// Gözler: kafa yüzeyinin dışında olacak şekilde öne alındı
const eyeL = ball(0.12, 0x2b1d1d, -0.25, 1.95, 0.72);
const eyeR = ball(0.12, 0x2b1d1d, 0.25, 1.95, 0.72);
const shineL = ball(0.04, 0xffffff, -0.22, 1.99, 0.84);
const shineR = ball(0.04, 0xffffff, 0.28, 1.99, 0.84);
shineL.castShadow = shineR.castShadow = false;

const cheekL = ball(0.1, 0xffa7b8, -0.45, 1.75, 0.58, 1, 0.6, 0.4);
const cheekR = ball(0.1, 0xffa7b8, 0.45, 1.75, 0.58, 1, 0.6, 0.4);
cheekL.castShadow = cheekR.castShadow = false;

const headGroup = new THREE.Group();
headGroup.add(head, muzzle, nose, earL, earR, eyeL, eyeR, shineL, shineR, cheekL, cheekR);
pet.add(body, belly, tail, pawL, pawR, headGroup);
scene.add(pet);

// Ekran yazıları ve uçan emojiler için stil
const style = document.createElement('style');
style.textContent = `
  .float { position: fixed; top: 45%; font-size: 40px; pointer-events: none;
    animation: floatUp 1.4s ease-out forwards; }
  @keyframes floatUp { from { opacity: 1; transform: translateY(0) scale(.8); }
    to { opacity: 0; transform: translateY(-120px) scale(1.4); } }
  .toast { position: fixed; left: 50%; bottom: 110px; transform: translateX(-50%);
    background: rgba(107,74,90,.92); color: #fff; padding: 10px 18px; border-radius: 999px;
    font-weight: 700; font-size: 14px; pointer-events: none; }
`;
document.head.appendChild(style);

function floatEmoji(emoji) {
  const el = document.createElement('div');
  el.className = 'float';
  el.textContent = emoji;
  el.style.left = 40 + Math.random() * 20 + '%';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}
function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}

// Mutluluk (şimdilik sadece ekranda gösterilir, kaydı sonraki aşamada)
const moodEl = document.getElementById('mood');
let mood = 80;
function addMood(n) {
  mood = Math.max(0, Math.min(100, mood + n));
  moodEl.textContent = mood;
}

// Animasyon durumu
let anim = { type: '', t: 0 };
function startAnim(type, duration) {
  anim = { type, t: duration };
}

// Butonlar: Besle, Sev, Oyna, Mağaza, Gardırop
const buttons = document.querySelectorAll('.btn');
buttons[0].addEventListener('click', () => { startAnim('feed', 2.2); floatEmoji('🍖'); addMood(2); });
buttons[1].addEventListener('click', () => { startAnim('love', 2.2); floatEmoji('💗'); addMood(3); });
buttons[2].addEventListener('click', () => { startAnim('play', 2.5); floatEmoji('🎾'); addMood(2); });
buttons[3].addEventListener('click', () => toast('Mağaza yakında!'));
buttons[4].addEventListener('click', () => toast('Gardırop yakında!'));

// Dokunma: kafaya dokunursan sevilir, gövdeye dokunursan zıplar
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(pet, true);
  if (hits.length === 0) return;
  let obj = hits[0].object, onHead = false;
  while (obj) { if (obj === headGroup) { onHead = true; break; } obj = obj.parent; }
  if (onHead) { startAnim('love', 1.8); floatEmoji('💗'); }
  else { startAnim('jump', 1.4); }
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

  const breath = Math.sin(t * 2) * 0.02;
  let jump = 0, eyeY = 1, tailSpeed = 3;
  let headX = 0, headY = breath * 1.5, headZ = 0;

  // Göz kırpma
  nextBlink -= dt;
  if (nextBlink <= 0) { blink = 0.15; nextBlink = 2 + Math.random() * 3; }
  blink = Math.max(0, blink - dt);
  if (blink > 0) eyeY = 0.1;

  // Aktif animasyon
  if (anim.t > 0) {
    anim.t -= dt;
    if (anim.type === 'jump') {
      jump = Math.abs(Math.sin(t * 9)) * 0.45;
      eyeY = 0.15;
      tailSpeed = 14;
    } else if (anim.type === 'love') {
      eyeY = 0.1;
      headX = Math.sin(t * 4) * 0.08;
      tailSpeed = 10;
    } else if (anim.type === 'feed') {
      headY -= 0.12 + Math.abs(Math.sin(t * 10)) * 0.1;
      headZ = 0.12;
      tailSpeed = 8;
    } else if (anim.type === 'play') {
      jump = Math.abs(Math.sin(t * 7)) * 0.6;
      tailSpeed = 16;
    }
  }

  body.scale.y = 0.9 + breath;
  headGroup.position.set(headX, headY, headZ);
  tail.rotation.y = Math.sin(t * tailSpeed) * 0.5;
  pet.position.y = jump;
  eyeL.scale.y = eyeR.scale.y = eyeY;
  shineL.visible = shineR.visible = eyeY > 0.5;

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();
