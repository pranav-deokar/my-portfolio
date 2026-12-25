'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, clamp } from './motion/store';
import { direct } from './motion/director';
import { Stage } from './stage/Stage';
import { chapters, identity } from './data/content';
import { roomChapters } from './world/plan';
import Cursor from './ui/Cursor';
import './film.css';

gsap.registerPlugin(ScrollTrigger);

type Mode = 'boot' | 'gl' | 'static';

export default function Film({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const chs: ReadonlyArray<{ id: string; label: string }> = bare ? roomChapters : chapters;
  const root = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [mode, setMode] = useState<Mode>('boot');
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const el = root.current!;
    motion.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    motion.touch = matchMedia('(hover: none), (pointer: coarse)').matches;

    let stage: Stage | null = null;
    let killed = false;
    const cleanups: Array<() => void> = [];

    /* ---------- smooth scroll ---------- */
    let lenis: Lenis | null = null;
    if (!motion.reduced) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.2, syncTouch: false });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
    }
    gsap.ticker.lagSmoothing(0);

    /* ---------- WebGL stage ---------- */
    if (bare) { motion.glOk = true; setMode('gl'); } else try {
      stage = new Stage(holder.current!);
      motion.glOk = true;
      setMode('gl');
      stage.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        if (killed) return; // a disposed stage (StrictMode remount) reports loss too; ignore it
        motion.glOk = false;
        setMode('static');
      });
    } catch (err) {
      console.warn('[portfolio] WebGL unavailable, using the static layout.', err);
      motion.glOk = false;
      stage = null;
      setMode('static');
      setReady(true);
    }

    /* ---------- pointer ---------- */
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth;
      const ny = e.clientY / window.innerHeight;
      motion.pvx = (nx - motion.px) * 0.6 + motion.pvx * 0.4;
      motion.pvy = (ny - motion.py) * 0.6 + motion.pvy * 0.4;
      motion.px = nx;
      motion.py = ny;
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    cleanups.push(() => window.removeEventListener('pointermove', onMove));

    /* ---------- frame loop (Lenis, ScrollTrigger and WebGL share one clock) ---------- */
    let last = 0;
    let prevY = window.scrollY;
    const tick = (t: number) => {
      const dt = Math.min(0.1, t - last);
      last = t;
      lenis?.raf(t * 1000);
      const y = lenis ? lenis.animatedScroll : window.scrollY;
      const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      motion.y = y;
      motion.limit = limit;
      motion.page = clamp(y / limit);
      const v = clamp((y - prevY) / Math.max(0.0166, dt) / 2600, -1, 1);
      prevY = y;
      motion.vel += (v - motion.vel) * 0.12;
      motion.pvx *= 0.86;
      motion.pvy *= 0.86;
      el.style.setProperty('--page', motion.page.toFixed(4));
      el.style.setProperty('--vel', motion.vel.toFixed(3));
      stage?.render(motion.reduced ? 0 : t, dt);
    };
    gsap.ticker.add(tick);
    cleanups.push(() => gsap.ticker.remove(tick));

    /* ---------- boot: load hero, register media, then play the opening ---------- */
    const boot = async () => {
      if (!stage) return;
      try {
        const imgs = Array.from(el.querySelectorAll<HTMLImageElement>('img[data-gl]'));
        await Promise.all(
          imgs.map((img) =>
            stage!.addMedia(img, { tilt: Number(img.dataset.tilt || 0), tint: Number(img.dataset.tint || 0.08), bend: Number(img.dataset.bend || 14) }).then((off) => cleanups.push(off)),
          ),
        );
      } catch (err) {
        console.warn('[portfolio] hero assets failed, using static layout', err);
        motion.glOk = false;
        setMode('static');
      }
      if (killed) return;
      setReady(true);
      if (motion.reduced) stage?.skipIntro();
      else stage?.playIntro();
    };
    let safetyMs = 6000;
    if (bare) { const onReady = () => setReady(true); window.addEventListener('pf:ready', onReady); cleanups.push(() => window.removeEventListener('pf:ready', onReady)); safetyMs = 9000; } else boot();
    const safety = window.setTimeout(() => setReady(true), safetyMs);
    cleanups.push(() => clearTimeout(safety));

    /* ---------- director + resize ---------- */
    const undirect = direct(el, lenis, stage);
    cleanups.push(undirect);
    const onResize = () => {
      stage?.resize();
      ScrollTrigger.refresh();
    };
    let rz = 0;
    const onResizeDebounced = () => {
      clearTimeout(rz);
      rz = window.setTimeout(onResize, 120);
    };
    window.addEventListener('resize', onResizeDebounced);
    cleanups.push(() => window.removeEventListener('resize', onResizeDebounced));

    /* ---------- active chapter (for the index) ---------- */
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const i = chs.findIndex((c) => c.id === (en.target as HTMLElement).id);
            if (i >= 0) setActive(i);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    const observeChapters = () => chs.forEach((c) => { const n = document.getElementById(c.id); if (n) io.observe(n); });
    observeChapters();
    if (bare) { window.addEventListener('pf:ready', observeChapters); cleanups.push(() => window.removeEventListener('pf:ready', observeChapters)); }
    cleanups.push(() => io.disconnect());

    return () => {
      killed = true;
      cleanups.forEach((f) => f());
      lenis?.destroy();
      lenisRef.current = null;
      stage?.dispose();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('pf-lock', menu);
    const l = lenisRef.current;
    if (menu) l?.stop();
    else l?.start();
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [menu]);

  const go = (id: string) => {
    setMenu(false);
    const node = document.getElementById(id);
    if (!node) return;
    const l = lenisRef.current;
    const dist = Math.abs(node.getBoundingClientRect().top);
    if (l) l.scrollTo(node, { offset: 0, duration: Math.min(3.6, Math.max(1.6, dist / 2400)), easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    else node.scrollIntoView({ behavior: 'auto' });
  };

  useEffect(() => {
    const f = (e: Event) => go(String((e as CustomEvent).detail));
    window.addEventListener('pf:goto', f);
    return () => window.removeEventListener('pf:goto', f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className={`pf pf-${mode} ${ready ? 'pf-ready' : ''}`} data-mode={mode}>
      <div ref={holder} className="pf-stage" aria-hidden="true" />
      <div className="pf-progress" aria-hidden="true"><i /></div>

      <a className="pf-skip" href={bare ? '#main' : '#capabilities'}>Skip to content</a>
      <header className="pf-nav">
        <a href="#home" className="pf-mark" onClick={(e) => { e.preventDefault(); go('home'); }} aria-label="Pranav Deokar, back to the opening">
          <span>PD</span>
        </a>
        <p className="pf-where" aria-live="polite">
          <b>{String(active + 1).padStart(2, '0')}</b>
          <span>{chs[active].label}</span>
        </p>
        <button className="pf-index" aria-expanded={menu} aria-controls="pf-menu" onClick={() => setMenu((v) => !v)} data-cursor="Index">
          <span>{menu ? 'Close' : 'Index'}</span>
          <i aria-hidden="true" />
        </button>
      </header>

      <nav id="pf-menu" className="pf-menu" aria-label="Chapters" hidden={!menu}>
        <ol>
          {chs.map((c, i) => (
            <li key={c.id} style={{ ['--i' as string]: i }}>
              <a href={'#' + c.id} onClick={(e) => { e.preventDefault(); go(c.id); }} tabIndex={menu ? 0 : -1}>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <span>{c.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <p>{identity.email}</p>
      </nav>

      <div className={'pf-loader ' + (ready ? 'is-done' : '')} aria-hidden={ready}>
        <span>Pranav Deokar</span>
        <i />
      </div>

      <main className="pf-main" id="main">{children}</main>
      <Cursor />
    </div>
  );
}
