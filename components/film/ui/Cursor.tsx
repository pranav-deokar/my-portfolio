'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from '../motion/store';

/**
 * Context-sensitive cursor. Any element can declare data-cursor="Label";
 * the ring grows and prints the label while the pointer is over it.
 */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const r = ring.current!;
    document.documentElement.classList.add('pf-cursor-on');
    const x = gsap.quickTo(r, 'x', { duration: 0.35, ease: 'power3.out' });
    const y = gsap.quickTo(r, 'y', { duration: 0.35, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
      const text = t?.dataset.cursor || '';
      const link = !!(e.target as HTMLElement | null)?.closest?.('a,button,summary,[role="button"]');
      r.classList.toggle('has-label', !!text);
      r.classList.toggle('is-link', link && !text);
      if (label.current && label.current.textContent !== text) label.current.textContent = text;
      r.classList.toggle('is-lens', !!(e.target as HTMLElement | null)?.closest?.('#home') && motion.glOk);
    };
    const down = () => r.classList.add('is-down');
    const up = () => r.classList.remove('is-down');
    const leave = () => r.classList.add('is-hidden');
    const enter = () => r.classList.remove('is-hidden');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    document.addEventListener('pointerenter', enter);
    return () => {
      document.documentElement.classList.remove('pf-cursor-on');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointerenter', enter);
    };
  }, []);

  return (
    <div ref={ring} className="pf-cursor is-hidden" aria-hidden="true">
      <span ref={label} />
    </div>
  );
}
