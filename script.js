// --- 1. Shader / Efeito Mesh 3D estilo David Heckhoff ---
const canvas = document.getElementById('webgl');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 2;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  alpha: true,
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Geometria de Esfera Distorcida
const geometry = new THREE.IcosahedronGeometry(1, 64);
const material = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  wireframe: true,
  transparent: true,
  opacity: 0.08
});

const mesh = new THREE.Mesh(geometry, material);
mesh.position.set(0.8, -0.2, 0);
scene.add(mesh);

// Animação Contínua Mesh
function animate() {
  requestAnimationFrame(animate);
  mesh.rotation.x += 0.001;
  mesh.rotation.y += 0.002;
  renderer.render(scene, camera);
}
animate();

// Responsividade 3D
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 2. Animações GSAP ---
gsap.registerPlugin(ScrollTrigger);

// Animação Hero
const tl = gsap.timeline();
tl.from(".hero-top-info", { opacity: 0, y: -20, duration: 1 })
  .from(".hero-title", { opacity: 0, y: 100, duration: 1.2, stagger: 0.2, ease: "power4.out" }, "-=0.8")
  .from(".hero-bottom-info", { opacity: 0, y: 20, duration: 0.8 }, "-=0.6");

// ScrollTrigger para os Cards
gsap.utils.toArray(".work-card").forEach((card) => {
  gsap.from(card, {
    scrollTrigger: {
      trigger: card,
      start: "top 85%",
    },
    opacity: 0,
    y: 60,
    duration: 1,
    ease: "power3.out"
  });
});