// 1. Scroll Suave via Lenis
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

// 2. Animação de Clique (Efeito Ripple Visual)
window.addEventListener('click', (e) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || e.target.closest('a, button')) return;
  const ripple = document.createElement('div');
  ripple.className = 'click-ripple';
  ripple.style.left = `${e.clientX}px`;
  ripple.style.top = `${e.clientY}px`;
  
  // Centralizar a bolinha do clique
  ripple.style.transform = 'translate(-50%, -50%)';

  document.body.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
  }, 600);
});

// 3. Fundo WebGL 3D em Three.js
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2.5;

const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

const vertexShader = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(pos.x * 2.0 + uTime * 0.7) * 0.15;
    pos.z += cos(pos.y * 2.0 + uTime * 0.7) * 0.15;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec3 color = vec3(0.02, 0.02, 0.02);
    float grid = sin(vUv.x * 45.0) * sin(vUv.y * 45.0);
    gl_FragColor = vec4(color + vec3(grid * 0.03), 0.85);
  }
`;

const geometry = new THREE.PlaneGeometry(6, 6, 40, 40);
const material = new THREE.ShaderMaterial({
  vertexShader: vertexShader,
  fragmentShader: fragmentShader,
  uniforms: { uTime: { value: 0 } },
  wireframe: true,
  transparent: true
});

const plane = new THREE.Mesh(geometry, material);
plane.rotation.x = -0.5;
scene.add(plane);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();
  material.uniforms.uTime.value = elapsedTime;
  plane.rotation.z = elapsedTime * 0.02;
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 4. Animações GSAP de Revelação ao Rolar
gsap.registerPlugin(ScrollTrigger);

gsap.from(".hero-title", {
  duration: 1.2,
  y: 80,
  opacity: 0,
  stagger: 0.2,
  ease: "power4.out"
});

gsap.utils.toArray(".timeline-item, .interactive-card, .cv-block").forEach((el) => {
  gsap.from(el, {
    scrollTrigger: {
      trigger: el,
      start: "top 85%",
    },
    y: 60,
    opacity: 0,
    duration: 0.9,
    ease: "power3.out"
  });
});

// Cinematic UI: barra de progresso, header adaptativo e microinterações leves.
(() => {
  const progress = document.querySelector('.scroll-progress');
  const header = document.querySelector('.header');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 0) + '%';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 32);
    scheduled = false;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateScrollUI); }
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  // Parallax discreto, somente com mouse preciso e movimento permitido.
  if (!reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
    const title = document.querySelector('.hero-title-container');
    const hero = document.querySelector('.hero');
    if (title && hero) {
      hero.addEventListener('pointermove', (event) => {
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        title.style.transform = 'translate3d(' + (x * 10).toFixed(1) + 'px,' + (y * 8).toFixed(1) + 'px,0)';
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { title.style.transform = ''; });
    }
  }

  // Evita imagens quebradas no layout caso um arquivo seja removido.
  document.querySelectorAll('.photos-gallery img').forEach(img => {
    img.addEventListener('error', () => {
      img.closest('figure')?.classList.add('photo-unavailable');
      img.alt = 'Fotografia temporariamente indisponível';
    });
  });
})();
