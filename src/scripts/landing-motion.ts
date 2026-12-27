/**
 * Motion landing (Fase 1, 2026-12-06).
 *
 * - Semua konten terlihat secara default (tanpa JS, reduced motion, atau
 *   kalau modul gagal dimuat). Skrip ini hanya menambah keadaan awal saat
 *   animasinya benar-benar akan jalan.
 * - Library dimuat lewat dynamic import setelah halaman `load`, jadi tidak
 *   bersaing dengan LCP (foto hero).
 * - Satu tata bahasa gerak: ease expo.out, semuanya naik dari bawah/tersingkap.
 *   Tiap section punya satu "landing", bukan efek yang sama berulang.
 * - Scroll tetap native (tanpa smooth scroll): respons langsung.
 */

import { animateTitles, animateValues, ease, inView, runMotion, type MotionKit } from './motion';

runMotion(start);

function start(kit: MotionKit) {
  const { gsap } = kit;

  // --- Kecepatan scroll native (tanpa smooth scroll) untuk marquee -------
  let velocity = 0;
  let last = window.scrollY;
  let lastTime = performance.now();
  window.addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      velocity = ((window.scrollY - last) / Math.max(now - lastTime, 1)) * 16;
      last = window.scrollY;
      lastTime = now;
    },
    { passive: true },
  );

  // --- Marquee hero ikut kecepatan scroll ---------------------------------
  // Hemat: marquee + ticker hanya jalan selama hero terlihat. Setelah hero
  // lewat, animasi CSS dijeda dan tidak ada callback per frame yang tersisa.
  const hero = document.querySelector<HTMLElement>('.hero-root');
  const marquee = document.querySelector<HTMLElement>('.hero-marquee-track');
  const marqueeAnim = marquee?.getAnimations()[0];
  if (marqueeAnim) {
    let rate = 1;
    const tick = () => {
      const target = 1 + Math.min(Math.abs(velocity) * 0.35, 6);
      rate += (target - rate) * 0.08;
      velocity *= 0.92;
      marqueeAnim.playbackRate = rate;
    };
    const setActive = (on: boolean) => {
      if (on) {
        marqueeAnim.play();
        gsap.ticker.add(tick);
      } else {
        marqueeAnim.pause();
        gsap.ticker.remove(tick);
      }
    };
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => setActive(entry.isIntersecting)).observe(hero);
    } else {
      setActive(true);
    }
  }

  // --- Sambungan: garis oranye ditarik saat hero meninggalkan layar -------
  const rule = document.querySelector<HTMLElement>('[data-spec-rule]');
  if (rule) {
    gsap.fromTo(
      rule,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: rule, start: 'top bottom', end: 'top 55%', scrub: true },
      },
    );
  }

  animateValues(kit, '[data-spec-value]', '[data-spec]');

  // --- Judul section: huruf naik dari mask, lalu stabilo disapu -----------
  animateTitles(kit);

  // --- Tech Stack: tanda + berputar masuk, item menyusul per baris --------
  gsap.utils.toArray<HTMLElement>('[data-stack-row]').forEach((row) => {
    if (inView(row)) return;
    const cross = row.querySelector('.stack-cross');
    const items = row.querySelectorAll('[data-stack-item]');
    const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } });
    if (cross) tl.from(cross, { rotate: -90, scale: 0, duration: 0.7, ease });
    tl.from(row.querySelector('.stack-cat'), { x: -24, opacity: 0, duration: 0.9, ease }, 0);
    if (items.length) tl.from(items, { y: 16, opacity: 0, duration: 0.7, ease, stagger: 0.035 }, 0.1);
  });

  // --- GitHub: heatmap tersapu dari minggu terbaru (kanan) ke belakang ---
  // Satu tween clip-path untuk seluruh grafik, bukan ±370 tween per sel
  // (dulu long task ±280 ms saat setup di ponsel).
  const heatmap = document.querySelector<HTMLElement>('[data-heatmap]');
  if (heatmap && !inView(heatmap)) {
    gsap.fromTo(
      heatmap,
      { clipPath: 'inset(0 0 0 100%)' },
      {
        clipPath: 'inset(0 0 0 0%)',
        duration: 1.2,
        ease: 'power3.out',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: heatmap, start: 'top 85%', once: true },
      },
    );
  }
}
