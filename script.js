// Registra o plugin do ScrollTrigger no GSAP
gsap.registerPlugin(ScrollTrigger);

// --- 1. Animação de Fundo 3D com Three.js ---
const canvas = document.getElementById('canvas3d');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Criando partículas 3D
const geometry = new THREE.BufferGeometry();
const count = 700;
const positions = new Float32Array(count * 3);

for (let i = 0; i < count * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 10;
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Localize esta parte no script.js:
const material = new THREE.PointsMaterial({
  size: 0.025,
  color: 0xff3366,
  transparent: true,
  opacity: 0.6
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

camera.position.z = 3;

// Interatividade com o mouse no 3D
let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth) - 0.5;
  mouseY = (event.clientY / window.innerHeight) - 0.5;
});

// Loop de Animação 3D
function animate3D() {
  requestAnimationFrame(animate3D);

  particles.rotation.y += 0.001;
  particles.rotation.x += 0.0005;

  // Movimento suave do fundo baseado no mouse
  particles.rotation.y += mouseX * 0.02;
  particles.rotation.x += mouseY * 0.02;

  renderer.render(scene, camera);
}
animate3D();

// Redimensionamento de Tela
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


// --- 2. Animações de Entrada e Scroll com GSAP ---

// Animação da Tela Inicial (Hero)
gsap.from(".reveal-text", {
  duration: 1.2,
  y: 60,
  opacity: 0,
  stagger: 0.2,
  ease: "power4.out",
  delay: 0.2
});

// Animação dos Títulos ao Rolar a Tela
gsap.utils.toArray(".reveal-title").forEach((title) => {
  gsap.from(title, {
    scrollTrigger: {
      trigger: title,
      start: "top 80%",
    },
    duration: 1,
    y: 40,
    opacity: 0,
    ease: "power3.out"
  });
});

// Animação Sequencial dos Cards de Projetos
gsap.from(".project-card", {
  scrollTrigger: {
    trigger: ".projects-grid",
    start: "top 75%",
  },
  duration: 0.8,
  y: 50,
  opacity: 0,
  stagger: 0.2,
  ease: "power3.out"
});