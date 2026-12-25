'use client';
import { useEffect, useRef, useState } from 'react';
import { createWorld } from '../world/scene';
import { motion, clamp } from '../motion/store';

/* the camera holds on six objects; each hold has a caption */
const caps = [
  { at: 0.0, k: 'The desk', t: 'Where it gets built.', d: 'A lamp, a screen and a notebook. Everything here is a real project, a real figure or a real date.' },
  { at: 0.19, k: 'On the monitor', t: 'Five projects.', d: 'NEXUS, AquaSweep, FinPilot AI, transformer fault prediction and AtomQuest, with source-backed evidence.' },
  { at: 0.375, k: 'In the notebook', t: 'Measured, not claimed.', d: 'Precision 90.53, recall 86, F1 88.21 from the detector’s evaluation. Field trials come next.' },
  { at: 0.5, k: 'The red book', t: 'Registered design.', d: 'Floating waste collection boat, registered 9 August 2026 with the team and guide.' },
  { at: 0.625, k: 'On the wall', t: 'The path so far.', d: 'B.Tech, ServiceNow, Celebal, the design registration and an accepted paper at ICIP 2027.' },
  { at: 0.75, k: 'On the shelf', t: 'The stack.', d: 'Python, SQL, PySpark, Gemini, Next.js, Docker, ESP32 and more, one book per discipline.' },
  { at: 0.875, k: 'Time well spent', t: 'In numbers.', d: 'Counted from the projects, the evaluation and the transcripts above.' },
  { at: 1.0, k: 'The card', t: 'Say hello.', d: 'pranavdeokar6@gmail.com' },
];

const stats = [
  { v: 4, d: 0, l: 'Projects shipped or built' },
  { v: 90.53, d: 2, l: 'Precision, %' },
  { v: 88.21, d: 2, l: 'F1 score, %' },
  { v: 7946, d: 0, l: 'Rows cleaned, Celebal' },
  { v: 8.98, d: 2, l: 'CGPA, B.Tech' },
  { v: 25, d: 0, l: 'App pages, FinPilot' },
];

export default function World() {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [ok, setOk] = useState(true);

  useEffect(() => {
    const el = host.current, sec = root.current;
    if (!el || !sec) return;
    let w: ReturnType<typeof createWorld>;
    try { w = createWorld(el, el.clientWidth || 1, el.clientHeight || 1); } catch { setOk(false); return; }
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
    const move = (e: PointerEvent) => { ptr.x = e.clientX / window.innerWidth - 0.5; ptr.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener('pointermove', move, { passive: true });
    const ro = new ResizeObserver(() => w.resize(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)));
    ro.observe(el);
    const capEls = Array.from(sec.querySelectorAll<HTMLElement>('[data-cap]'));
    const bar = sec.querySelector<HTMLElement>('.world-prog i');
    const statBox = sec.querySelector<HTMLElement>('.world-stats');
    const statEls = Array.from(sec.querySelectorAll<HTMLElement>('[data-stat]'));
    let vis = false, raf = 0, sp = 0;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '10% 0px' });
    io.observe(sec);
    const t0 = performance.now(); let last = t0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!vis) return;
      const span = Math.max(1, sec.offsetHeight - window.innerHeight);
      const p = clamp((motion.y - sec.offsetTop) / span);
      sp += (p - sp) * (1 - Math.exp(-dt * 5));
      ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 3)); ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 3));
      w.update(sp, { x: ptr.sx, y: ptr.sy }, (performance.now() - t0) / 1000);
      w.render();
      capEls.forEach((n, i) => {
        const o = clamp(1 - Math.abs(sp - caps[i].at) / 0.06);
        n.style.opacity = String(o);
        n.style.transform = `translateY(${(1 - o) * (sp < caps[i].at ? 26 : -26)}px)`;
        n.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      });
      if (bar) bar.style.transform = `scaleX(${sp})`;
      if (statBox) {
        const so = clamp(1 - Math.abs(sp - 0.875) / 0.065);
        statBox.style.opacity = String(so); statBox.style.transform = `translateY(${(1 - so) * 30}px)`;
        const k = clamp((sp - 0.82) / 0.05);
        statEls.forEach((n, i) => {
          const st = stats[i]; const e = 1 - Math.pow(1 - clamp(k * 1.3 - i * 0.08), 3);
          n.textContent = (st.v * e).toLocaleString('en-IN', { minimumFractionDigits: st.d, maximumFractionDigits: st.d });
        });
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', move); w.dispose(); };
  }, []);

  return (
    <section id="desk" ref={root} className={`world${ok ? '' : ' world-off'}`} data-tone="ember" aria-label="The desk: projects, research and path">
      <div className="world-pin">
        <div className="world-gl-host" ref={host} />
        <div className="world-vig" aria-hidden="true" />
        <p className="eyebrow world-eye">Inside the work</p>
        {caps.map((c, i) => (
          <div className="world-cap" data-cap key={c.k} style={i === 0 ? undefined : undefined}>
            <span className="hero-capk">{c.k}</span>
            <b>{c.t}</b>
            <p>{c.d}</p>
          </div>
        ))}
        <div className="world-stats" aria-hidden="true">
          {stats.map((s, i) => (<div key={s.l}><b data-stat>{s.v}</b><span>{s.l}</span></div>))}
        </div>
        <div className="world-prog" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
