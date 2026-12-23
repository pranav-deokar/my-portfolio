/**
 * One shared, mutable motion state. The DOM chapters, Lenis, GSAP and the WebGL
 * stage all read and write this object so that there is a single source of
 * truth for scroll, velocity and pointer. It is deliberately not React state:
 * it changes every frame.
 */
export const motion = {
  y: 0, // scroll position in px
  limit: 1, // max scroll
  page: 0, // 0..1 overall progress
  vel: 0, // smoothed scroll velocity, roughly -1..1
  px: 0.5, // pointer 0..1 (viewport)
  py: 0.5,
  pvx: 0, // pointer velocity (viewport units / frame)
  pvy: 0,
  w: 1,
  h: 1,
  touch: false,
  reduced: false,
  glOk: false,
  hero: 0, // 0 = hero fully in view, 1 = scrolled past
};

export type Tone = 'gold' | 'petrol' | 'ember' | 'ink';

/** Palette pairs [primary light, secondary fog] per chapter, linear display values 0..1. */
export const tones: Record<Tone, { a: [number, number, number]; b: [number, number, number]; light: number }> = {
  gold: { a: [0.62, 0.52, 0.38], b: [0.07, 0.06, 0.05], light: 0.6 },
  petrol: { a: [0.5, 0.47, 0.42], b: [0.06, 0.06, 0.06], light: 0.6 },
  ember: { a: [0.6, 0.5, 0.36], b: [0.07, 0.06, 0.05], light: 0.6 },
  ink: { a: [0.4, 0.36, 0.3], b: [0.04, 0.04, 0.04], light: 0.5 },
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
