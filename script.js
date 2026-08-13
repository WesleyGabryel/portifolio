// --- 1. Scroll Suave via Lenis ---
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

// --- 2. Custom Magnetic Cursor ---
const dot = document.querySelector('.cursor-dot');
const follower = document.querySelector('.cursor-follower');

let mouse = { x: 0, y: 0 };
let pos = { x: 0, y: 0 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  
  dot.style.transform = `translate3d(${mouse.x - 4}px, ${mouse.y - 4}px, 0)`;
});

function loopCursor() {
  pos.x += (mouse.x - pos.x) * 0.1;
  pos.y += (mouse.y - pos.y) * 0.1;
  follower.style.transform = `translate3d(${pos.x - 20}px, ${pos.y - 20}px, 0)`;
  requestAnimationFrame(loopCursor);
}
loopCursor();

// --- 3. WebGL Shader Canvas com Three.js (Distorção Shader 3D) ---
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2;

const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Custom Shader Material (Ondas 3D de fundo)
const vertexShader = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(pos.x * 3.0 + uTime) * 0.15;
    pos.z += cos(pos.y * 3.0 + uTime) * 0.15;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec3 color = vec3(0.03, 0.03, 0.03);
    float grid = sin(vUv.x * 50.0) * sin(vUv.y * 50.0);
    gl_FragColor = vec4(color + vec3(grid * 0.03), 0.8);
  }
`;

const geometry = new THREE.PlaneGeometry(5, 5, 64, 64);
const material = new THREE.ShaderMaterial({
  vertexShader: vertexShader,
  fragmentShader: fragmentShader,
  uniforms: {
    uTime: { value: 0 }
  },
  wireframe: true,
  transparent: true
});

const plane = new THREE.Mesh(geometry, material);
plane.rotation.x = -0.5;
scene.add(plane);

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();
  material.uniforms.uTime.value = elapsedTime;

  plane.rotation.z = elapsedTime * 0.05;

  renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 4. Animações GSAP ScrollTrigger ---
gsap.registerPlugin(ScrollTrigger);

// Hero Entrance
gsap.from(".hero-title", {
  duration: 1.5,
  y: 120,
  opacity: 0,
  stagger: 0.2,
  ease: "power4.out",
  delay: 0.2
});

// Reveal dos Cards
gsap.utils.toArray(".project-item").forEach((item) => {
  gsap.from(item, {
    scrollTrigger: {
      trigger: item,
      start: "top 85%",
    },
    y: 100,
    opacity: 0,
    duration: 1.2,
    ease: "power3.out"
  });
});