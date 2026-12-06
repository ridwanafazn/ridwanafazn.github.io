/**
 * Fondasi motion halaman publik (GSAP + ScrollTrigger + SplitText).
 *
 * Aturan yang dipakai semua halaman:
 * - Konten selalu terlihat secara default. Keadaan awal (tersembunyi) hanya
 *   ditambahkan oleh GSAP tepat sebelum animasinya jalan, jadi tanpa JS,
 *   dengan `prefers-reduced-motion`, atau saat modul gagal dimuat, tidak ada
 *   yang tertahan.
 * - Library dimuat lewat dynamic import setelah `load` + idle, supaya tidak
 *   bersaing dengan LCP. Layar pertama dianimasikan CSS, bukan GSAP.
 * - Elemen yang sudah terlihat saat GSAP siap tidak pernah disembunyikan
 *   ulang (`inView`), jadi tidak ada kedip tampil → hilang → muncul.
 * - Scroll tetap native (tanpa smooth scroll).
 * - Satu tata bahasa gerak: ease expo.out, naik dari bawah / tersingkap.
 */
import type { gsap as GSAP } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextType } from 'gsap/SplitText';

export interface MotionKit {
  gsap: typeof GSAP;
  ScrollTrigger: typeof ScrollTriggerType;
  SplitText: typeof SplitTextType;
}

export const ease = 'expo.out';

/** Sudah (sebagian) masuk layar saat ini? */
export const inView = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;

/** Jalankan `start` setelah load + idle, kecuali pengguna minta gerak dikurangi. */
export function runMotion(start: (kit: MotionKit) => void | Promise<void>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const go = async () => {
    try {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/SplitText'),
      ]);
      gsap.registerPlugin(ScrollTrigger, SplitText);
      document.documentElement.classList.add('has-motion');
      await start({ gsap, ScrollTrigger, SplitText });
      // Font display baru selesai dimuat → posisi trigger bisa bergeser.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    } catch {
      // Gagal memuat modul: konten sudah terlihat, tidak ada yang perlu dipulihkan.
    }
  };

  const idle = () => {
    const ric = (
      window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }
    ).requestIdleCallback;
    if (ric) ric(go, { timeout: 1200 });
    else window.setTimeout(go, 200);
  };

  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

/**
 * Judul `.land-title[data-split]`: huruf naik dari mask per kata, lalu
 * stabilo lime (`[data-hl]`) disapu dari kiri.
 */
export function animateTitles({ gsap, SplitText }: MotionKit, root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('.land-title[data-split]').forEach((title) => {
    if (inView(title)) return;
    const hl = title.querySelector<HTMLElement>('[data-hl]');
    const target = hl ?? title;
    if (hl) gsap.set(hl, { backgroundSize: '0% 0.3em' });

    SplitText.create(target, {
      type: 'words,chars',
      mask: 'words',
      wordsClass: 'split-word',
      autoSplit: true,
      onSplit(self) {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: title, start: 'top 86%', once: true },
        });
        tl.from(self.chars, { yPercent: 115, duration: 1, ease, stagger: 0.022 });
        if (hl) tl.to(hl, { backgroundSize: '100% 0.3em', duration: 0.8, ease: 'power3.inOut' }, '-=0.55');
        return tl;
      },
    });
  });
}

/** Nilai besar (spec strip / meta plate) tersingkap dari bawah, berurutan. */
export function animateValues({ gsap }: MotionKit, selector: string, trigger: string | Element) {
  const values = gsap.utils.toArray<HTMLElement>(selector);
  const el = typeof trigger === 'string' ? document.querySelector(trigger) : trigger;
  if (!values.length || (el && inView(el))) return;
  gsap.from(values, {
    yPercent: 60,
    opacity: 0,
    clipPath: 'inset(0 0 100% 0)',
    duration: 1,
    ease,
    stagger: 0.08,
    clearProps: 'clipPath',
    scrollTrigger: { trigger, start: 'top 85%', once: true },
  });
}

/** Tanda crosshair `.land-cross` berputar masuk saat terlihat. */
export function animateCrosses({ gsap }: MotionKit, selector = '[data-cross]') {
  gsap.utils.toArray<HTMLElement>(selector).forEach((cross) => {
    if (inView(cross)) return;
    gsap.from(cross, {
      rotate: -90,
      scale: 0,
      duration: 0.7,
      ease,
      scrollTrigger: { trigger: cross, start: 'top 92%', once: true },
    });
  });
}

/** Elemen daftar naik bergantian per kelompok yang masuk layar. */
export function animateBatch({ gsap, ScrollTrigger }: MotionKit, selector: string, y = 22) {
  const items = gsap.utils.toArray<HTMLElement>(selector).filter((item) => !inView(item));
  if (!items.length) return;
  // Keadaan awal dipasang sekali di depan (bukan saat masuk layar), supaya
  // elemen tidak sempat terlihat lalu berkedip hilang di tepi bawah.
  gsap.set(items, { y, opacity: 0 });
  ScrollTrigger.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { y: 0, opacity: 1, duration: 0.9, ease, stagger: 0.06, overwrite: true }),
  });
}
