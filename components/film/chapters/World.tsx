'use client';
import { useEffect, useRef, useState } from 'react';
import { createWorld } from '../world/scene';
import { motion, clamp } from '../motion/store';

/* the camera holds on six objects; each hold has a caption */
const caps = [
  { at: 0.0, k: 'The desk', t: 'Where it gets built.', d: 'A lamp, a screen and a notebook. Everything below is a real project, a real figure or a real date.' },
  { at: 0.21, k: 'On the monitor', t: 'Four projects.', d: 'AquaSweep, FinPilot AI, transformer fault prediction and AtomQuest, as they actually look.' },
  { at: 0.5, k: 'In the notebook', t: 'Measured, not claimed.', d: 'Precision 90.53, recall 86, F1 88.21 from the detector’s evaluation. Field trials come next.' },
  { at: 0.67, k: 'On the shelf', t: 'Registered design.', d: 'Floating waste collection boat, registered 9 August 2026 with the team and guide.' },
  { at: 0.84, k: 'On the wall', t: 'The path so far.', d: 'B.Tech, ServiceNow, Celebal, the design registration and an accepted paper at ICIP 2027.' },
  { at: 1.0, k: 'The card', t: 'Say hello.', d: 'pranavdeokar6@gmail.com' },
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
        const o = clamp(1 - Math.abs(sp - caps[i].at) / 0.075);
        n.style.opacity = String(o);
        n.style.transform = `translateY(${(1 - o) * (sp < caps[i].at ? 26 : -26)}px)`;
        n.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      });
      if (bar) bar.style.transform = `scaleX(${sp})`;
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
        <div className="world-prog" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
