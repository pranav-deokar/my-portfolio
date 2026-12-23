'use client';
import { useEffect, useRef } from 'react';
import { identity } from '../data/content';

const words = ['Pranav', 'Deokar'];

/** Quiet network drawn on a 2D canvas: drifting nodes, hairline links, gentle pull toward the pointer. */
function useNetwork(ref: React.RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999, on: false };
    type N = { x: number; y: number; vx: number; vy: number; r: number };
    let nodes: N[] = [];
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, Math.max(26, (w * h) / 22000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18, r: Math.random() * 1.2 + 0.6,
      }));
    };
    const link = Math.min(190, Math.max(120, 0));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const L = Math.max(130, Math.min(200, w * 0.14));
      for (const n of nodes) {
        if (!reduced) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
          if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
          if (mouse.on) {
            const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
            if (d < 240 && d > 1) { n.x += (dx / d) * 0.25; n.y += (dy / d) * 0.25; }
          }
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < L) {
            const mx = (a.x + b.x) / 2 - mouse.x, my = (a.y + b.y) / 2 - mouse.y;
            const near = mouse.on ? Math.max(0, 1 - Math.hypot(mx, my) / 260) : 0;
            ctx.strokeStyle = `rgba(160,190,210,${(1 - d / L) * (0.17 + near * 0.35)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        const near = mouse.on ? Math.max(0, 1 - Math.hypot(n.x - mouse.x, n.y - mouse.y) / 220) : 0;
        ctx.fillStyle = `rgba(200,220,235,${0.42 + near * 0.6})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + near * 1.4, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = mouse.y > -50 && mouse.y < r.height + 50; };
    size(); draw();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('pointermove', move); };
  }, [ref]);
}

export default function Hero() {
  const cv = useRef<HTMLCanvasElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  useNetwork(cv);

  /* letters swell in weight as the pointer passes over them */
  useEffect(() => {
    const el = name.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>('.hl'));
    const cur = letters.map(() => 300), tgt = letters.map(() => 300);
    let mx = -9999, my = -9999, raf = 0;
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const tick = () => {
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        tgt[i] = 300 + Math.max(0, 1 - d / 320) * 330;
        cur[i] += (tgt[i] - cur[i]) * 0.08;
        l.style.fontVariationSettings = `'opsz' 144, 'wght' ${cur[i].toFixed(0)}`;
      });
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
  }, []);

  let k = 0;
  return (
    <section id="home" className="hero" data-scene data-tone="petrol" aria-label="Opening">
      <canvas ref={cv} className="hero-net" aria-hidden="true" />
      <div className="hero-sticky">
        <p className="eyebrow hero-top">{identity.role} <i /> Kopargaon, India</p>
        <h1 className="hero-name" ref={name} aria-label="Pranav Deokar">
          {words.map((wd) => (
            <span key={wd} className="hw" aria-hidden="true">
              {wd.split('').map((ch) => (
                <span className="hm" key={k}><span className="hl" style={{ animationDelay: `${0.25 + k++ * 0.07}s` }}>{ch}</span></span>
              ))}
            </span>
          ))}
        </h1>
        <div className="hero-foot">
          <p className="hero-line">Intelligent software and data-driven systems, from vision on a boat to agents that reason over your own documents.</p>
          <div className="hero-row">
            <a className="hero-link" href="#work" data-cursor="Work">See the work <span aria-hidden="true">↓</span></a>
            <a className="hero-link quiet" href="#contact" data-cursor="Contact">Get in touch</a>
          </div>
          <p className="hero-tags" aria-hidden="true"><span>AI / ML</span><span>Data engineering</span><span>Software</span></p>
        </div>
      </div>
    </section>
  );
}
