'use client';
import { useEffect, useRef } from 'react';
import { motion } from '../motion/store';

/** Kinetic divider: outlined type that drifts, speeds up and reverses with the scroll. */
export default function Marquee({ words, flip = false }: { words: string[]; flip?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0, dir = flip ? 1 : -1, raf = 0, vis = true;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; });
    io.observe(el);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!vis || reduced) return;
      const half = el.scrollWidth / 2;
      if (Math.abs(motion.vel) > 0.02) dir = (motion.vel > 0 ? -1 : 1) * (flip ? -1 : 1);
      x += dir * (0.5 + Math.abs(motion.vel) * 38);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [flip]);
  const row = words.map((w, i) => (<span key={i}>{w}<em aria-hidden="true">✦</em></span>));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" ref={track}>{row}{row}{row}{row}</div>
    </div>
  );
}
