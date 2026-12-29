/* Motion is driven exclusively by document scroll; no hover, timers or pointer tracking. */
(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.progress span');
  const hero = document.querySelector('.hero');
  const portrait = document.querySelector('.portrait');
  const orbit = document.querySelector('.orbit-one');
  const ticker = document.querySelector('.ticker');
  const track = document.querySelector('.ticker-track');
  const reveal = [...document.querySelectorAll('[data-reveal]')];
  const artwork = [...document.querySelectorAll('.project-cover')];
  const nav = [...document.querySelectorAll('.header nav a')].map(link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
  let frame = 0;
  let hasScrolled = window.scrollY > 0;
  function draw() {
    frame = 0;
    const height = window.innerHeight;
    const max = document.documentElement.scrollHeight - height;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(window.scrollY / max) : 0})`;
    const reduced = motion.matches;
    const ratio = hero ? clamp(window.scrollY / Math.max(hero.offsetHeight, 1)) : 0;
    if (portrait) portrait.style.transform = reduced ? '' : `scale(${1.045 + ratio * .07}) translateY(${ratio * 9}px)`;
    if (orbit) orbit.style.transform = reduced ? '' : `rotate(${-20 + ratio * 34}deg)`;
    if (ticker && track) {
      const travel = Math.max(0, track.scrollWidth - ticker.clientWidth);
      const position = clamp((height - ticker.getBoundingClientRect().top) / (height + ticker.offsetHeight));
      track.style.transform = reduced ? '' : `translateX(${-travel * position}px)`;
    }
    for (const el of reveal) {
      const rect = el.getBoundingClientRect();
      // Content visible on initial load stays still. The progress is reversible.
      const amount = reduced || !hasScrolled ? 1 : clamp((height - rect.top) / Math.min(height * .27, 230));
      el.style.opacity = String(.34 + amount * .66);
      el.style.transform = `translate3d(0,${(1 - amount) * 30}px,0)`;
    }
    for (const cover of artwork) {
      const rect = cover.getBoundingClientRect();
      const phase = clamp((height - rect.top) / (height + rect.height));
      const art = cover.querySelector('.study-art, .efomm-art, .web-art, .store-art');
      if (art) art.style.translate = reduced ? '' : `0 ${(phase - .5) * -26}px`;
    }
    let active = null;
    for (const item of nav) if (item.section.getBoundingClientRect().top <= height * .38) active = item;
    for (const item of nav) {
      if (item === active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  window.addEventListener('scroll', () => { hasScrolled = true; schedule(); }, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  motion.addEventListener('change', schedule);
  window.addEventListener('load', schedule, {once:true});
  draw();
})();
