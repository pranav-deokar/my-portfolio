import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type Lenis from 'lenis';
import { motion, clamp, type Tone } from './store';
import type { Stage } from '../stage/Stage';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * The director turns data-attributes in the markup into one coherent motion
 * system, instead of every section owning its own animation code.
 *
 *  data-scene          section gets --sp (0..1) as it crosses the viewport
 *  data-track          tall section: --p (0..1) while its sticky child is pinned
 *  data-tone="gold"    tells the WebGL stage which atmosphere to light
 *  data-split="lines|chars"  masked kinetic type reveal
 *  data-count="90.53"  number that counts up (data-decimals optional)
 *  data-drift="-18"    element drifts on scrub (parallax); % of its own height
 *  data-magnetic       element leans towards the pointer
 */
export function direct(root: HTMLElement, lenis: Lenis | null, stage: Stage | null): () => void {
  const reduced = motion.reduced;
  const ctx = gsap.context(() => {
    // ---------- scene progress variables ----------
    root.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => el.style.setProperty('--sp', s.progress.toFixed(4)),
      });
    });
    root.querySelectorAll<HTMLElement>('[data-track]').forEach((el) => {
      const steps = Number(el.dataset.steps || 0);
      const items = steps ? Array.from(el.querySelectorAll<HTMLElement>('[data-i]')) : [];
      let last = -1;
      const apply = (p: number) => {
        el.style.setProperty('--p', p.toFixed(4));
        if (!steps) return;
        // dwell slightly longer on the first and last step
        const idx = Math.min(steps - 1, Math.max(0, Math.floor(p * steps * 0.999)));
        if (idx === last) return;
        last = idx;
        el.dataset.step = String(idx);
        items.forEach((n) => n.classList.toggle('is-on', Number(n.dataset.i) === idx));
        items.forEach((n) => n.classList.toggle('is-past', Number(n.dataset.i) < idx));
      };
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => apply(s.progress),
        onRefresh: (s) => apply(s.progress),
      });
    });

    // ---------- atmosphere per chapter ----------
    if (stage) {
      root.querySelectorAll<HTMLElement>('[data-tone]').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (s) => s.isActive && stage.setTone(el.dataset.tone as Tone),
        });
      });
    }

    // ---------- chapter curtains: a hairline draws across as each chapter arrives ----------
    root.querySelectorAll<HTMLElement>('section[data-scene]:not(#home)').forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 92%',
        end: 'top 35%',
        scrub: true,
        onUpdate: (s) => sec.style.setProperty('--enter', String(s.progress)),
      });
    });

    // ---------- hero exit ----------
    const hero = root.querySelector<HTMLElement>('#home');
    if (hero) {
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (s) => {
          motion.hero = clamp(s.progress * 1.08);
          hero.style.setProperty('--hero', String(motion.hero));
        },
      });
    }

    if (reduced) {
      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        el.textContent = Number(el.dataset.count).toFixed(Number(el.dataset.decimals || 0));
      });
      return;
    }

    // ---------- kinetic type ----------
    root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
      const mode = el.dataset.split === 'chars' ? 'chars,words' : 'lines';
      SplitText.create(el, {
        type: mode,
        mask: el.dataset.split === 'chars' ? undefined : 'lines',
        linesClass: 'pf-line',
        wordsClass: 'pf-word',
        charsClass: 'pf-char',
        autoSplit: true,
        onSplit: (self) => {
          const targets = el.dataset.split === 'chars' ? self.chars : self.lines;
          return gsap.from(targets, {
            yPercent: el.dataset.split === 'chars' ? 115 : 108,
            rotate: el.dataset.split === 'chars' ? 4 : 0,
            duration: 1.15,
            ease: 'expo.out',
            stagger: el.dataset.split === 'chars' ? 0.018 : 0.09,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        },
      });
    });

    // ---------- counters ----------
    root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const end = Number(el.dataset.count);
      const dec = Number(el.dataset.decimals || 0);
      const o = { v: 0 };
      gsap.to(o, {
        v: end,
        duration: 2.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        onUpdate: () => (el.textContent = o.v.toFixed(dec)),
      });
    });

    // ---------- parallax drift ----------
    root.querySelectorAll<HTMLElement>('[data-drift]').forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: -Number(el.dataset.drift) / 2 },
        { yPercent: Number(el.dataset.drift) / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
      );
    });

    // ---------- velocity skew rows ----------
    const skewTargets = gsap.utils.toArray<HTMLElement>('[data-skew]', root);
    const skew = skewTargets.map((el) => gsap.quickSetter(el, 'skewX', 'deg') as (v: number) => void);
    const tick = () => {
      const s = motion.vel * -7;
      skew.forEach((set) => set(s));
    };
    gsap.ticker.add(tick);

    // ---------- magnetic elements ----------
    if (!motion.touch) {
      root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
        const qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const k = Number(el.dataset.magnetic) || 0.28;
          qx(dx * k);
          qy(dy * k);
        };
        const leave = () => {
          qx(0);
          qy(0);
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
      });
    }

    return () => gsap.ticker.remove(tick);
  }, root);

  const refresh = () => ScrollTrigger.refresh();
  const imgs = Array.from(root.querySelectorAll('img'));
  imgs.forEach((i) => !i.complete && i.addEventListener('load', refresh, { once: true }));
  (document as Document & { fonts?: FontFaceSet }).fonts?.ready.then(refresh).catch(() => {});

  return () => {
    ctx.revert();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    lenis; // lenis lifecycle is owned by Film
  };
}
