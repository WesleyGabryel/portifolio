// --- 1. Scroll Suave controlado pela Rodinha do Mouse (Lenis) ---
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// --- 2. Cursor Personalizado que Segue o Mouse ---
const cursor = document.querySelector('.custom-cursor');
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  cursorX += (mouseX - cursorX) * 0.15;
  cursorY += (mouseY - cursorY) * 0.15;
  cursor.style.transform = `translate3d(${cursorX - 10}px, ${cursorY - 10}px, 0)`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

// --- 3. WebGL / Three.js Esfera Mesh 3D Interativa ---
const canvas = document.getElementById('webgl');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2.2;

const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Mesh com Geometria Icosaedro e Wireframe
const geometry = new THREE.IcosahedronGeometry(1.2, 32);
const material = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  wireframe: true,
  transparent: true,
  opacity: 0.12
});

const mesh = new THREE.Mesh(geometry, material);
mesh.position.set(0.6, -0.1, 0);
scene.add(mesh);

// Rotação suave baseada na posição do cursor
function animate3D() {
  requestAnimationFrame(animate3D);

  mesh.rotation.x += 0.0015;
  mesh.rotation.y += 0.0025;

  // Interação da esfera com a posição do mouse
  mesh.rotation.y += (mouseX / window.innerWidth - 0.5) * 0.02;
  mesh.rotation.x += (mouseY / window.innerHeight - 0.5) * 0.02;

  renderer.render(scene, camera);
}
animate3D();

// Redimensionamento de Tela
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 4. Animações de Scroll com GSAP ---
gsap.registerPlugin(ScrollTrigger);

// Hero Reveal
const tl = gsap.timeline();
tl.from(".hero-top-info", { opacity: 0, y: -30, duration: 1 })
  .from(".hero-title", { opacity: 0, y: 120, duration: 1.4, stagger: 0.2, ease: "power4.out" }, "-=0.8")
  .from(".hero-bottom-info", { opacity: 0, y: 30, duration: 1 }, "-=0.6");

// Revelação dos Cards de Trabalhos
gsap.utils.toArray(".work-card").forEach((card) => {
  gsap.from(card, {
    scrollTrigger: {
      trigger: card,
      start: "top 85%",
    },
    opacity: 0,
    y: 80,
    duration: 1.2,
    ease: "power3.out"
  });
});