import { projects, media, metrics, timeline, stack, capabilities, identity, resumes } from '../data/content';
import type { Doc } from './plan';

export const SERIF = '"Fraunces Variable", Georgia, serif';
export const SANS = '"Inter Variable", system-ui, sans-serif';
export const MONO = '"JetBrains Mono", ui-monospace, monospace';
const GOLD = '#d9a35b', CREAM = '#f2ebde';

export type Hit = { x: number; y: number; w: number; h: number; label: string; href?: string; copy?: string; inspect?: { src: string; alt: string } };
export type Activity = { calendar: { date: string; level: number }[] | null; commits: { repo: string; sha: string; url: string; message: string; date: string }[] } | null;
export type Social = { platform: string; url: string };

export async function fontsReady() {
  try {
    await Promise.all(['300 40px "Fraunces Variable"', '400 40px "Fraunces Variable"', '400 20px "Inter Variable"', '500 20px "Inter Variable"', '400 20px "JetBrains Mono"', '500 20px "JetBrains Mono"'].map((f) => document.fonts.load(f)));
    await document.fonts.ready;
  } catch { /* canvas falls back to the system serif */ }
}

export function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, max = 99) {
  const words = text.split(' '); let line = '', n = 0;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; if (++n >= max) return y; } else line = t;
  }
  if (line) g.fillText(line, x, y);
  return y + lh;
}
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const pill = (g: CanvasRenderingContext2D, x: number, y: number, label: string, font: string, fill?: string, ink = CREAM, pad = 22, h = 46) => {
  g.font = font; const w = g.measureText(label).width + pad * 2;
  rr(g, x, y, w, h, h / 2);
  if (fill) { g.fillStyle = fill; g.fill(); } else { g.strokeStyle = 'rgba(217,163,91,.6)'; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = ink; g.textBaseline = 'middle'; g.fillText(label, x + pad, y + h / 2 + 1); g.textBaseline = 'alphabetic';
  return w;
};

/* ───────────────── images ───────────────── */
const imgs: Record<string, HTMLImageElement> = {};
const listeners = new Set<() => void>();
export function onImages(f: () => void) { listeners.add(f); return () => listeners.delete(f); }
function loadImg(key: string, src: string, cors = false) {
  if (imgs[key]) return imgs[key];
  const i = new Image(); if (cors) i.crossOrigin = 'anonymous';
  i.onload = () => listeners.forEach((f) => f());
  i.src = src; imgs[key] = i; return i;
}
export function preload(docs: Doc[]) {
  loadImg('nexus', media.nexus.src); loadImg('fin', media.fin.src); loadImg('grid', media.grid.src); loadImg('atom', media.atom.src); loadImg('aqua', media.aquaApp.src);
  docs.forEach((d) => d.image && !/\.(pdf|mp4|webm|mov)(\?|$)/i.test(d.image) && loadImg('doc:' + d.id, d.image, true));
}
const okImg = (k: string) => { const i = imgs[k]; return i && i.complete && i.naturalWidth ? i : null; };
export const getImg = okImg;

/* ───────────────── monitor ───────────────── */
const shots = projects.map((p) => p.id);
export const SW = 1920, SH = 1080;

function drawSlide(g: CanvasRenderingContext2D, i: number): Hit[] {
  const hits: Hit[] = [];
  const p = projects[i];
  g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, SW, SH);
  const gr = g.createRadialGradient(SW * 0.72, SH * 0.3, 40, SW * 0.72, SH * 0.3, SW * 0.7);
  gr.addColorStop(0, 'rgba(217,163,91,.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
  g.fillStyle = 'rgba(242,235,222,.06)'; g.fillRect(0, 0, SW, 64);
  ['#c9674a', GOLD, '#8aa07a'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(46 + k * 34, 32, 9, 0, 6.3); g.fill(); });
  g.fillStyle = 'rgba(242,235,222,.5)'; g.font = `500 20px ${MONO}`; g.fillText('selected-work — pranav.dev', SW / 2 - 150, 39);
  g.fillStyle = GOLD; g.font = `500 22px ${MONO}`; g.fillText(`${p.index} / ${String(projects.length).padStart(2, '0')}  ·  ${p.kind.toUpperCase()}  ·  ${p.year}`, 90, 180);
  g.fillStyle = CREAM; g.font = `300 104px ${SERIF}`;
  const ty = wrap(g, p.title, 90, 300, 780, 108);
  g.fillStyle = 'rgba(242,235,222,.7)'; g.font = `400 29px ${SANS}`;
  const ly = wrap(g, p.lead, 90, ty + 26, 720, 42);
  g.font = `500 19px ${MONO}`;
  let x = 90, y = ly + 30;
  p.stack.slice(0, 5).forEach((s) => {
    const w = g.measureText(s).width + 34;
    if (x + w > 830) { x = 90; y += 54; }
    rr(g, x, y - 27, w, 40, 20); g.strokeStyle = 'rgba(217,163,91,.55)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(242,235,222,.85)'; g.fillText(s, x + 17, y); x += w + 12;
  });
  /* buttons */
  let bx = 90; const by = SH - 190;
  if (p.live) { const w = pill(g, bx, by, 'Open live site ↗', `500 24px ${SANS}`, GOLD, '#1a130b', 30, 62); hits.push({ x: bx, y: by, w, h: 62, label: 'Open live site', href: p.live }); bx += w + 16; }
  if (p.repo) { const w = pill(g, bx, by, 'Source on GitHub ↗', `500 24px ${SANS}`, undefined, CREAM, 30, 62); hits.push({ x: bx, y: by, w, h: 62, label: 'Open source', href: p.repo }); }
  if (!p.live && !p.repo) { g.fillStyle = 'rgba(242,235,222,.45)'; g.font = `italic 300 26px ${SERIF}`; g.fillText('Source repository to be published', bx, by + 40); }
  /* the real capture */
  const im = okImg(shots[i]);
  const fx = 940, fy = 220, fw = 880, fh = 560;
  g.fillStyle = '#151311'; rr(g, fx, fy, fw, fh, 16); g.fill(); g.strokeStyle = 'rgba(242,235,222,.14)'; g.lineWidth = 2; g.stroke();
  g.save(); rr(g, fx + 8, fy + 8, fw - 16, fh - 16, 10); g.clip();
  if (im) {
    if (shots[i] === 'aqua') { g.fillStyle = '#0e0d0c'; g.fillRect(fx, fy, fw, fh); const s = Math.min((fh - 40) / im.naturalHeight, (fw - 40) / im.naturalWidth); g.drawImage(im, fx + (fw - im.naturalWidth * s) / 2, fy + (fh - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); }
    else g.drawImage(im, fx + 8, fy + 8, fw - 16, fh - 16);
  } else { g.fillStyle = '#1b1815'; g.fillRect(fx, fy, fw, fh); }
  g.restore();
  g.fillStyle = 'rgba(242,235,222,.4)'; g.font = `500 17px ${MONO}`; g.fillText(p.id === 'nexus' ? 'SYSTEM ARCHITECTURE · FROM REPOSITORY' : p.id === 'aqua' ? 'ORIGINAL ANDROID CONTROL INTERFACE' : p.id === 'grid' ? 'RENDERED FROM SOURCE' : 'PUBLIC LANDING PAGE', fx, fy + fh + 34);
  return hits;
}

export class Slides {
  canvases: HTMLCanvasElement[] = [];
  hits: Hit[][] = [];
  constructor(public s = 1) {
    projects.forEach(() => { const c = document.createElement('canvas'); c.width = Math.round(SW * s); c.height = Math.round(SH * s); this.canvases.push(c); });
    this.redraw();
  }
  redraw() { this.canvases.forEach((c, i) => { const g = c.getContext('2d')!; g.setTransform(this.s, 0, 0, this.s, 0, 0); this.hits[i] = drawSlide(g, i); }); }
  /** pos 0..projects.length-1 continuous, on 0..1 power. One slide leaves before the next arrives so text never overlaps. */
  compose(g: CanvasRenderingContext2D, pos: number, on: number) {
    g.fillStyle = '#0a0908'; g.fillRect(0, 0, SW, SH);
    const n = projects.length, a = Math.min(n - 1, Math.floor(pos + 1e-6)), f = pos - a;
    const e = f * f * (3 - 2 * f), out = 1 - Math.min(1, e * 2), inn = Math.max(0, e * 2 - 1);
    if (out > 0.01) { g.globalAlpha = out; g.drawImage(this.canvases[a], -e * 150, 0, SW, SH); }
    if (a + 1 < n && inn > 0.01) { g.globalAlpha = inn; g.drawImage(this.canvases[a + 1], (1 - e) * 150, 0, SW, SH); }
    g.globalAlpha = 1;
    for (let k = 0; k < n; k++) { g.fillStyle = Math.abs(pos - k) < 0.5 ? GOLD : 'rgba(242,235,222,.2)'; g.fillRect(90 + k * 62, SH - 84, 46, 4); }
    if (on < 0.999) {
      /* power-on: a bright line opens into the picture */
      const k = Math.min(1, on * 1.25), h = SH * k * k;
      g.fillStyle = `rgba(6,5,4,${1 - Math.min(1, on * 1.6)})`; g.fillRect(0, 0, SW, SH);
      g.fillStyle = '#050403'; g.fillRect(0, 0, SW, (SH - h) / 2); g.fillRect(0, (SH + h) / 2, SW, (SH - h) / 2);
      if (on > 0.02) { g.fillStyle = `rgba(255,220,170,${0.7 * (1 - on)})`; g.fillRect(0, SH / 2 - 2, SW, 4); }
    }
  }
}

/* ───────────────── whiteboard (capabilities) ───────────────── */
export const BW = 2048, BH = 1024;
export function drawBoard(g: CanvasRenderingContext2D, active: number) {
  g.fillStyle = '#1b1714'; g.fillRect(0, 0, BW, BH);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,236,200,${Math.random() * 0.025})`; g.fillRect(Math.random() * BW, Math.random() * BH, 40 + Math.random() * 160, 2 + Math.random() * 6); }
  g.fillStyle = GOLD; g.font = `500 26px ${MONO}`; g.fillText('WHAT I BUILD', 90, 100);
  g.fillStyle = 'rgba(242,235,222,.9)'; g.font = `300 74px ${SERIF}`; g.fillText('Five things, done properly.', 90, 190);
  capabilities.forEach((c, i) => {
    const y = 300 + i * 132;
    const w = Math.max(0, 1 - Math.abs(active - i));
    g.fillStyle = `rgba(217,163,91,${0.05 + w * 0.12})`; rr(g, 70, y - 74, BW - 140, 112, 14); g.fill();
    g.fillStyle = `rgba(217,163,91,${0.5 + w * 0.5})`; g.font = `500 28px ${MONO}`; g.fillText(c.n, 100, y);
    g.fillStyle = `rgba(242,235,222,${0.45 + w * 0.55})`; g.font = `300 ${64 + w * 6}px ${SERIF}`; g.fillText(c.title, 190, y + 4);
    g.fillStyle = `rgba(242,235,222,${0.3 + w * 0.5})`; g.font = `400 26px ${SANS}`; g.fillText(c.tags, 760, y - 6);
    g.fillStyle = `rgba(217,163,91,${w * 0.9})`; g.fillRect(190, y + 20, 520 * w, 3);
  });
}

/* ───────────────── wall notes ───────────────── */
export function drawNote(g: CanvasRenderingContext2D, i: number, S = 768) {
  const t = timeline[i], k = S / 512;
  g.fillStyle = ['#e9c46a', '#e4d6b5', '#d8b08a', '#cfd5b0', '#e0b8a0'][i % 5]; g.fillRect(0, 0, S, S);
  for (let n = 0; n < 500; n++) { g.fillStyle = `rgba(80,50,20,${Math.random() * 0.04})`; g.fillRect(Math.random() * S, Math.random() * S, 2, 2 + Math.random() * 14); }
  g.fillStyle = '#3a2c1c'; g.font = `500 ${22 * k}px ${MONO}`; g.fillText(t.when.toUpperCase(), 34 * k, 56 * k);
  g.font = `400 ${42 * k}px ${SERIF}`; wrap(g, t.title, 34 * k, 120 * k, S - 68 * k, 48 * k);
  g.font = `400 ${22 * k}px ${SANS}`; g.fillStyle = 'rgba(58,44,28,.82)'; wrap(g, t.body, 34 * k, 270 * k, S - 68 * k, 30 * k, 5);
  g.fillStyle = '#7a2e2a'; g.font = `500 ${20 * k}px ${MONO}`; g.fillText(t.fact.toUpperCase().slice(0, 34), 34 * k, S - 36 * k);
}

/* ───────────────── shelf ───────────────── */
export const spineCols = ['#6b3b2a', '#3d4a3a', '#8a6a3a', '#5a2c3a', '#5a4630', '#6a5a46'];
export function drawSpine(g: CanvasRenderingContext2D, i: number) {
  g.fillStyle = spineCols[i]; g.fillRect(0, 0, 160, 640);
  g.fillStyle = 'rgba(236,200,140,.7)'; g.fillRect(0, 50, 160, 4); g.fillRect(0, 586, 160, 4); g.fillRect(0, 62, 160, 1.5);
  g.save(); g.translate(80, 320); g.rotate(-Math.PI / 2); g.fillStyle = '#f0e2c4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `500 54px ${SERIF}`; g.fillText(stack[i].group.replace('Infrastructure & edge', 'Edge & infra').replace('LLM & agentic AI', 'LLM & agents'), 0, 0); g.restore();
}
export function drawShelfCover(g: CanvasRenderingContext2D, i: number) {
  const s = stack[i];
  g.fillStyle = spineCols[i]; g.fillRect(0, 0, 640, 800);
  g.strokeStyle = 'rgba(236,200,140,.65)'; g.lineWidth = 3; g.strokeRect(34, 34, 572, 732);
  g.fillStyle = '#e8c88f'; g.font = `500 22px ${MONO}`; g.fillText(`0${i + 1} / 0${stack.length}`, 70, 100);
  g.fillStyle = '#f6ecd6'; g.font = `300 66px ${SERIF}`; const y = wrap(g, s.group, 70, 190, 500, 70);
  g.font = `400 34px ${SANS}`; g.fillStyle = 'rgba(246,236,214,.92)';
  s.items.forEach((it, k) => g.fillText('·  ' + it, 70, y + 40 + k * 56));
}

/* ───────────────── book pages ───────────────── */
export const PW = 640, PH = 914;
const paper = (g: CanvasRenderingContext2D, ruled = true) => {
  g.fillStyle = '#efe6d3'; g.fillRect(0, 0, PW, PH);
  for (let n = 0; n < 700; n++) { g.fillStyle = `rgba(120,90,50,${Math.random() * 0.04})`; g.fillRect(Math.random() * PW, Math.random() * PH, 1 + Math.random() * 3, 1 + Math.random() * 3); }
  if (ruled) { g.strokeStyle = 'rgba(120,96,60,.16)'; g.lineWidth = 1.5; for (let y = 150; y < PH - 30; y += 36) { g.beginPath(); g.moveTo(30, y); g.lineTo(PW - 30, y); g.stroke(); } }
};
export function drawCover(g: CanvasRenderingContext2D, kind: 'nb' | 'reg') {
  const col = kind === 'nb' ? '#3a2418' : '#7a2e2a';
  g.fillStyle = col; g.fillRect(0, 0, PW, PH);
  for (let n = 0; n < 1400; n++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; g.fillRect(Math.random() * PW, Math.random() * PH, 2, 2); }
  g.strokeStyle = 'rgba(217,163,91,.75)'; g.lineWidth = 3; g.strokeRect(34, 34, PW - 68, PH - 68); g.lineWidth = 1; g.strokeRect(46, 46, PW - 92, PH - 92);
  g.textAlign = 'center'; g.fillStyle = '#e8c88f';
  g.font = `500 22px ${MONO}`; g.fillText(kind === 'nb' ? 'FIELD NOTES' : 'REGISTRY', PW / 2, 230);
  g.font = `300 78px ${SERIF}`;
  if (kind === 'nb') { g.fillText('Research', PW / 2, 400); g.fillText('& evaluation', PW / 2, 486); } else { g.fillText('The', PW / 2, 400); g.fillText('documented', PW / 2, 486); g.fillText('record', PW / 2, 572); }
  g.font = `italic 300 30px ${SERIF}`; g.fillText(kind === 'nb' ? 'AquaSweep detector · ICIP 2027' : 'Designs · papers · certificates', PW / 2, 700);
  g.beginPath(); g.arc(PW / 2, 790, 22, 0, 6.3); g.strokeStyle = 'rgba(217,163,91,.7)'; g.lineWidth = 2; g.stroke();
  g.textAlign = 'left';
}
export function drawEndpaper(g: CanvasRenderingContext2D, kind: 'nb' | 'reg') {
  g.fillStyle = kind === 'nb' ? '#d9c7a4' : '#6a2824'; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = kind === 'nb' ? 'rgba(90,60,30,.12)' : 'rgba(232,200,143,.1)'; g.lineWidth = 2;
  for (let y = -PH; y < PH * 2; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(PW, y + PW); g.stroke(); g.beginPath(); g.moveTo(PW, y); g.lineTo(0, y + PW); g.stroke(); }
  g.fillStyle = kind === 'nb' ? '#3b2f22' : '#e8c88f'; g.textAlign = 'center'; g.font = `italic 300 34px ${SERIF}`;
  g.fillText(kind === 'nb' ? 'Property of P. Deokar' : 'Kept in order', PW / 2, PH / 2); g.textAlign = 'left';
}
export function drawBlank(g: CanvasRenderingContext2D, note?: string) {
  paper(g);
  if (note) { g.fillStyle = 'rgba(59,47,34,.5)'; g.font = `italic 300 30px ${SERIF}`; g.fillText(note, 60, PH - 80); }
}
export function drawPaperPage(g: CanvasRenderingContext2D) {
  paper(g);
  g.fillStyle = '#7a2e2a'; g.font = `500 20px ${MONO}`; g.fillText('ACCEPTED · ORAL PRESENTATION', 60, 90);
  g.fillStyle = '#2a2018'; g.font = `300 52px ${SERIF}`;
  const y = wrap(g, 'Detection-to-Retrieval Analysis and Domain Adaptation', 60, 170, PW - 120, 58);
  g.font = `italic 300 36px ${SERIF}`; g.fillStyle = '#3b2f22'; const y2 = wrap(g, 'for Floating-Waste Collection', 60, y + 4, PW - 120, 44);
  g.font = `500 22px ${MONO}`; g.fillStyle = '#a8602c'; g.fillText('ICIP 2027 · VIT PUNE', 60, y2 + 40); g.fillText('25–27 FEBRUARY 2027', 60, y2 + 72); g.fillText('SENSORS AND IOT TRACK', 60, y2 + 104);
  g.font = `400 27px ${SANS}`; g.fillStyle = 'rgba(42,32,24,.8)';
  wrap(g, 'A lightweight model evaluation, and an honest look at the gap between detecting an object and retrieving it.', 60, y2 + 190, PW - 120, 40);
  g.fillStyle = 'rgba(59,47,34,.55)'; g.font = `italic 400 24px ${SERIF}`; g.fillText('Accepted, not yet published.', 60, PH - 70);
}
export function drawMetricsPage(g: CanvasRenderingContext2D, reveal: number) {
  paper(g);
  g.fillStyle = '#3b2f22'; g.font = `500 20px ${MONO}`; g.fillText('HOW WELL DOES IT SEE?', 60, 80);
  g.font = `300 50px ${SERIF}`; g.fillText('Evaluation', 60, 145);
  metrics.slice(0, 5).forEach((m, i) => {
    const y = 250 + i * 118, k = Math.min(1, Math.max(0, reveal * 1.5 - i * 0.12)), e = 1 - Math.pow(1 - k, 3);
    g.fillStyle = '#3b2f22'; g.font = `500 20px ${MONO}`; g.fillText(m.k.toUpperCase(), 60, y);
    g.fillStyle = 'rgba(59,47,34,.14)'; g.fillRect(60, y + 16, PW - 120, 10);
    g.fillStyle = '#a8602c'; g.fillRect(60, y + 16, (PW - 120) * (m.v / 100) * e, 10);
    g.fillStyle = '#2a2018'; g.font = `300 52px ${SERIF}`; g.textAlign = 'right'; g.fillText((m.v * e).toFixed(m.v % 1 ? 2 : 0) + '%', PW - 60, y + 2); g.textAlign = 'left';
  });
}
export function drawSpeedPage(g: CanvasRenderingContext2D, reveal: number) {
  paper(g);
  const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, reveal)), 3);
  g.fillStyle = '#3b2f22'; g.font = `500 20px ${MONO}`; g.fillText('ON THE RASPBERRY PI', 60, 80);
  g.fillStyle = '#2a2018'; g.font = `300 150px ${SERIF}`; g.fillText(String(Math.round(75 * e)), 60, 290);
  g.font = `500 26px ${MONO}`; g.fillStyle = '#a8602c'; g.fillText('MS PER FRAME', 70, 340);
  g.fillStyle = '#2a2018'; g.font = `300 150px ${SERIF}`; g.fillText((13.33 * e).toFixed(2), 60, 560);
  g.font = `500 26px ${MONO}`; g.fillStyle = '#a8602c'; g.fillText('FRAMES PER SECOND', 70, 610);
  g.fillStyle = 'rgba(42,32,24,.75)'; g.font = `400 27px ${SANS}`;
  wrap(g, 'Quantized YOLO11n (INT8) running at the edge, not in the cloud.', 60, 700, PW - 120, 40);
}
export function drawHonestPage(g: CanvasRenderingContext2D) {
  paper(g);
  g.fillStyle = '#7a2e2a'; g.font = `500 20px ${MONO}`; g.fillText('READ THIS BEFORE QUOTING ME', 60, 90);
  g.fillStyle = '#2a2018'; g.font = `300 56px ${SERIF}`; wrap(g, 'What these numbers are not.', 60, 180, PW - 120, 62);
  g.font = `400 29px ${SANS}`; g.fillStyle = 'rgba(42,32,24,.85)';
  wrap(g, 'They are reported model-evaluation figures. They are not a measured autonomous retrieval success rate. Field trials of the boat have not been carried out yet.', 60, 360, PW - 120, 44);
}
export function drawDesignPage(g: CanvasRenderingContext2D) {
  g.fillStyle = '#f1e7d0'; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = '#7a2e2a'; g.lineWidth = 4; g.strokeRect(30, 30, PW - 60, PH - 60); g.lineWidth = 1; g.strokeRect(42, 42, PW - 84, PH - 84);
  g.textAlign = 'center'; g.fillStyle = '#7a2e2a'; g.font = `500 22px ${MONO}`; g.fillText('CERTIFICATE OF REGISTRATION', PW / 2, 130);
  g.fillStyle = '#2a2018'; g.font = `300 56px ${SERIF}`; g.fillText('Industrial design', PW / 2, 230);
  g.font = `italic 300 36px ${SERIF}`; g.fillText('Floating waste', PW / 2, 330); g.fillText('collection boat', PW / 2, 380);
  g.font = `300 92px ${SERIF}`; g.fillStyle = '#a8602c'; g.fillText('512756-001', PW / 2, 540);
  g.font = `500 22px ${MONO}`; g.fillStyle = '#3b2f22'; g.fillText('CLASS 12-06', PW / 2, 600); g.fillText('REGISTERED 9 AUGUST 2026', PW / 2, 640);
  g.font = `italic 400 26px ${SERIF}`; g.fillStyle = 'rgba(42,32,24,.75)'; g.fillText('Jointly registered with the team and guide', PW / 2, 740);
  g.beginPath(); g.arc(PW / 2, 830, 34, 0, 6.3); g.strokeStyle = '#7a2e2a'; g.lineWidth = 3; g.stroke(); g.textAlign = 'left';
}
export function drawIcipPage(g: CanvasRenderingContext2D) {
  paper(g, false);
  g.textAlign = 'center'; g.fillStyle = '#7a2e2a'; g.font = `500 22px ${MONO}`; g.fillText('LETTER OF ACCEPTANCE', PW / 2, 120);
  g.fillStyle = '#2a2018'; g.font = `300 84px ${SERIF}`; g.fillText('ICIP 2027', PW / 2, 250);
  g.font = `italic 300 34px ${SERIF}`; g.fillText('Oral presentation', PW / 2, 310);
  g.font = `300 70px ${SERIF}`; g.fillStyle = '#a8602c'; g.fillText('25–27 Feb', PW / 2, 480);
  g.font = `500 22px ${MONO}`; g.fillStyle = '#3b2f22'; g.fillText('VIT PUNE · SENSORS AND IOT TRACK', PW / 2, 540);
  g.font = `italic 400 26px ${SERIF}`; g.fillStyle = 'rgba(42,32,24,.7)'; g.fillText('Accepted, not yet published', PW / 2, 640); g.textAlign = 'left';
}
export function drawDocPage(g: CanvasRenderingContext2D, d: Doc) {
  paper(g, false);
  g.fillStyle = '#7a2e2a'; g.font = `500 20px ${MONO}`; g.fillText(('CERTIFICATE · ' + (d.issuer || 'RECOGNITION')).toUpperCase().slice(0, 44), 50, 80);
  g.fillStyle = '#2a2018'; g.font = `300 42px ${SERIF}`; const y = wrap(g, d.title, 50, 140, PW - 100, 48, 3);
  const im = okImg('doc:' + d.id);
  const top = y + 10, hgt = PH - top - 160;
  if (im) {
    const s = Math.min((PW - 100) / im.naturalWidth, hgt / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(50 + (PW - 100 - w) / 2 + 5, top + 5, w, h);
    g.drawImage(im, 50 + (PW - 100 - w) / 2, top, w, h);
  } else if (d.description) { g.font = `400 26px ${SANS}`; g.fillStyle = 'rgba(42,32,24,.8)'; wrap(g, d.description, 50, top + 30, PW - 100, 38, 12); }
  g.fillStyle = 'rgba(59,47,34,.6)'; g.font = `italic 400 24px ${SERIF}`; g.fillText([d.issuer, d.date].filter(Boolean).join(' · ').slice(0, 52), 50, PH - 60);
}

/* ───────────────── phone ───────────────── */
export const PHW = 540, PHH = 1170;
export function drawPhone(g: CanvasRenderingContext2D, copied: boolean, socials: Social[], time: string): Hit[] {
  const hits: Hit[] = [];
  g.fillStyle = '#0b0a09'; g.fillRect(0, 0, PHW, PHH);
  const gr = g.createRadialGradient(PHW / 2, 0, 20, PHW / 2, 0, 700); gr.addColorStop(0, 'rgba(217,163,91,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, PHW, PHH);
  g.fillStyle = 'rgba(242,235,222,.7)'; g.font = `500 22px ${SANS}`; g.fillText(time || '9:41', 40, 54); g.textAlign = 'right'; g.fillText('IST', PHW - 40, 54); g.textAlign = 'left';
  rr(g, PHW / 2 - 70, 22, 140, 36, 18); g.fillStyle = '#000'; g.fill();
  g.beginPath(); g.arc(70, 160, 44, 0, 6.3); g.fillStyle = GOLD; g.fill(); g.fillStyle = '#1a130b'; g.font = `500 34px ${SERIF}`; g.textAlign = 'center'; g.fillText('PD', 70, 172); g.textAlign = 'left';
  g.fillStyle = CREAM; g.font = `300 44px ${SERIF}`; g.fillText('Pranav Deokar', 135, 156);
  g.fillStyle = 'rgba(242,235,222,.55)'; g.font = `400 21px ${SANS}`; g.fillText('Kopargaon, India · open to roles', 135, 190);
  let y = 250;
  const row = (label: string, sub: string, h: Hit | null, primary = false) => {
    rr(g, 30, y, PHW - 60, 84, 22);
    if (primary) { g.fillStyle = GOLD; g.fill(); } else { g.fillStyle = 'rgba(242,235,222,.07)'; g.fill(); g.strokeStyle = 'rgba(242,235,222,.12)'; g.lineWidth = 1.5; g.stroke(); }
    g.fillStyle = primary ? '#1a130b' : CREAM; g.font = `500 27px ${SANS}`; g.fillText(label, 56, y + 38);
    g.fillStyle = primary ? 'rgba(26,19,11,.7)' : 'rgba(242,235,222,.5)'; g.font = `400 19px ${SANS}`; g.fillText(sub, 56, y + 65);
    g.fillStyle = primary ? '#1a130b' : GOLD; g.font = `500 30px ${SANS}`; g.textAlign = 'right'; g.fillText('↗', PHW - 56, y + 52); g.textAlign = 'left';
    if (h) hits.push({ ...h, x: 30, y, w: PHW - 60, h: 84 });
    y += 100;
  };
  row('Email me', identity.email, { x: 0, y: 0, w: 0, h: 0, label: 'Email', href: 'mailto:' + identity.email }, true);
  row('LinkedIn', 'in/pranav-deokar', { x: 0, y: 0, w: 0, h: 0, label: 'LinkedIn', href: identity.linkedin });
  row('GitHub', '@pranav-deokar', { x: 0, y: 0, w: 0, h: 0, label: 'GitHub', href: identity.github });
  row(copied ? 'Copied ✓' : 'Copy email address', 'to the clipboard', { x: 0, y: 0, w: 0, h: 0, label: 'Copy email', copy: identity.email });
  socials.slice(0, 1).forEach((s) => row(s.platform, s.url.replace(/^https?:\/\//, '').slice(0, 34), { x: 0, y: 0, w: 0, h: 0, label: s.platform, href: s.url }));
  g.fillStyle = GOLD; g.font = `500 18px ${MONO}`; g.fillText('RÉSUMÉ · TAILORED BY ROLE', 36, y + 24); y += 44;
  resumes.forEach((r) => {
    rr(g, 30, y, PHW - 60, 64, 18); g.fillStyle = 'rgba(217,163,91,.1)'; g.fill();
    g.fillStyle = CREAM; g.font = `400 24px ${SANS}`; g.fillText(r.label, 56, y + 40); g.fillStyle = GOLD; g.font = `500 28px ${SANS}`; g.textAlign = 'right'; g.fillText('↓', PHW - 56, y + 42); g.textAlign = 'left';
    hits.push({ x: 30, y, w: PHW - 60, h: 64, label: 'Résumé · ' + r.label, href: '/api/resume-download/' + r.k }); y += 76;
  });
  g.fillStyle = 'rgba(242,235,222,.35)'; rr(g, PHW / 2 - 70, PHH - 26, 140, 6, 3); g.fill();
  return hits;
}

/* ───────────────── laptop ───────────────── */
export const LW = 1280, LH = 840;
export function drawLaptop(g: CanvasRenderingContext2D, a: Activity, failed: boolean): Hit[] {
  const hits: Hit[] = [];
  g.fillStyle = '#0d0c0a'; g.fillRect(0, 0, LW, LH);
  g.fillStyle = 'rgba(242,235,222,.06)'; g.fillRect(0, 0, LW, 52);
  ['#c9674a', GOLD, '#8aa07a'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(34 + k * 28, 26, 7, 0, 6.3); g.fill(); });
  g.fillStyle = 'rgba(242,235,222,.5)'; g.font = `500 17px ${MONO}`; g.fillText('~/pranav-deokar — public activity', LW / 2 - 150, 32);
  g.fillStyle = GOLD; g.font = `500 20px ${MONO}`; g.fillText('DEVELOPMENT RECORD', 60, 120);
  g.fillStyle = CREAM; g.font = `300 70px ${SERIF}`; g.fillText('The work continues.', 60, 196);
  const days = a?.calendar || [];
  const active = days.filter((d) => d.level > 0).length;
  g.fillStyle = 'rgba(242,235,222,.6)'; g.font = `400 24px ${SANS}`;
  g.fillText(days.length ? `${active} active days in the last year` : failed || a ? 'Activity unavailable right now' : 'Loading public activity…', 60, 244);
  if (days.length) {
    const levels = ['rgba(236,230,218,.08)', '#5b4426', '#9a6f37', '#d9a35b', '#f4d9a6'];
    const off = new Date(days[0].date + 'T00:00:00Z').getUTCDay(), weeks = Math.ceil((days.length + off) / 7);
    const cw = Math.min(21, (LW - 120) / weeks), ch = cw * 0.86;
    days.forEach((d, i) => { const w = Math.floor((i + off) / 7), r = (i + off) % 7; g.fillStyle = levels[Math.min(4, d.level)]; rr(g, 60 + w * cw, 290 + r * (ch + 3), cw - 3, ch, 3); g.fill(); });
  }
  let y = 290 + 7 * 21 + 70;
  (a?.commits || []).slice(0, 3).forEach((c) => {
    rr(g, 60, y, LW - 120, 62, 12); g.fillStyle = 'rgba(242,235,222,.05)'; g.fill();
    g.fillStyle = GOLD; g.font = `500 17px ${MONO}`; g.fillText((c.repo.split('/').pop() || c.repo).slice(0, 24), 82, y + 38);
    g.fillStyle = 'rgba(242,235,222,.85)'; g.font = `400 21px ${SANS}`; g.fillText(c.message.split('\n')[0].slice(0, 70), 330, y + 38);
    if (c.url) hits.push({ x: 60, y, w: LW - 120, h: 62, label: 'Open commit', href: c.url });
    y += 72;
  });
  const w = pill(g, 60, LH - 96, '@pranav-deokar on GitHub ↗', `500 22px ${SANS}`, GOLD, '#1a130b', 26, 54);
  hits.push({ x: 60, y: LH - 96, w, h: 54, label: 'Open GitHub', href: identity.github });
  return hits;
}


/* ───────────────── card box ───────────────── */
export const CW = 420, CH = 588;
export type DeckFace =
  | { kind: 'empty'; kicker: string; title: string; sub: string }
  | { kind: 'image'; kicker: string; title: string; src: string; caption: string }
  | { kind: 'info'; kicker: string; title: string; rows: { t: string; d: string }[] };
export function drawDeckCard(g: CanvasRenderingContext2D, f: DeckFace, i: number, img?: HTMLImageElement) {
  const tab = spineCols[i % spineCols.length];
  g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, CW, CH);
  for (let n = 0; n < 1600; n++) { g.fillStyle = `rgba(120,90,50,${Math.random() * 0.05})`; g.fillRect(Math.random() * CW, Math.random() * CH, 1 + Math.random() * 3, 1 + Math.random() * 3); }
  g.fillStyle = tab; g.fillRect(0, 0, CW, 96);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 94, CW, 3);
  g.textAlign = 'left'; g.fillStyle = '#e8c88f'; g.font = `500 14px ${MONO}`; g.fillText(f.kicker.toUpperCase(), 26, 38);
  g.fillStyle = '#f4ecdb'; g.font = `300 34px ${SERIF}`; g.fillText(f.title, 26, 76);
  g.fillStyle = 'rgba(244,236,219,.5)'; g.font = `500 13px ${MONO}`; g.textAlign = 'right'; g.fillText(String(i + 1).padStart(2, '0'), CW - 26, 38); g.textAlign = 'left';
  if (f.kind === 'image') {
    const bx = 28, by = 112, bw = CW - 56, bh = CH - by - 52;
    g.fillStyle = 'rgba(60,40,20,.12)'; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    if (img && img.naturalWidth) {
      const k = Math.min(bw / img.naturalWidth, bh / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
      g.drawImage(img, bx + (bw - w) / 2, by + (bh - h) / 2, w, h);
    }
    g.fillStyle = '#5a4630'; g.textAlign = 'center'; g.font = `500 13px ${MONO}`; g.fillText(f.caption.toUpperCase(), CW / 2, CH - 22); g.textAlign = 'left';
    return;
  }
  if (f.kind === 'empty') {
    g.save(); g.setLineDash([9, 7]); g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = 2; g.strokeRect(34, 132, CW - 68, 262); g.restore();
    g.strokeStyle = 'rgba(90,60,30,.4)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(34, 132); g.lineTo(CW - 34, 394); g.moveTo(CW - 34, 132); g.lineTo(34, 394); g.stroke();
    g.fillStyle = '#e8dcc2'; g.fillRect(CW / 2 - 96, 238, 192, 52);
    g.fillStyle = '#5a4630'; g.textAlign = 'center'; g.font = `500 15px ${MONO}`; g.fillText('DOCUMENT TO BE ADDED', CW / 2, 270);
    g.fillStyle = '#3b2f22'; g.font = `italic 300 22px ${SERIF}`; wrapC(g, f.sub, CW / 2, 450, CW - 90, 30);
    g.textAlign = 'left';
    return;
  }
  const n = f.rows.length, small = n > 4;
  let y = 138;
  const step = Math.min(small ? 74 : 112, (CH - 150) / n);
  f.rows.forEach((r) => {
    g.fillStyle = tab; g.font = `600 ${small ? 14 : 15}px ${MONO}`; g.fillText(r.t.toUpperCase(), 26, y);
    g.fillStyle = '#3b2f22'; g.font = `400 ${small ? 14 : 16}px ${SANS}`;
    wrap(g, r.d, 26, y + (small ? 19 : 22), CW - 52, small ? 18 : 21, 4);
    y += step;
  });
}
function wrapC(g: CanvasRenderingContext2D, text: string, cx: number, y: number, maxW: number, lh: number) {
  const words = text.split(' '); let line = '';
  words.forEach((w) => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, cx, y); y += lh; line = w; } else line = t; });
  g.fillText(line, cx, y);
}
