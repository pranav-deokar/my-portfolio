import { projects, media, metrics, timeline, identity } from '../data/content';

const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Inter Variable", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';

const imgs: Record<string, HTMLImageElement> = {};
export function preload() {
  const list: Record<string, string> = { nexus: media.nexus.src, fin: media.fin.src, grid: media.grid.src, atom: media.atom.src, aqua: media.aquaApp.src, aquaF: media.aquaFront.src };
  Object.entries(list).forEach(([k, src]) => { const i = new Image(); i.src = src; imgs[k] = i; });
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' '); let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t;
  }
  if (line) g.fillText(line, x, y);
  return y + lh;
}

const shots = projects.map((p) => p.id);

/** One project slide on the monitor, drawn at horizontal offset `dx` with alpha. */
function slide(g: CanvasRenderingContext2D, i: number, dx: number, alpha: number, W: number, H: number) {
  const p = projects[i];
  g.save(); g.globalAlpha = alpha; g.translate(dx, 0);
  g.fillStyle = '#d9a35b'; g.font = `500 22px ${MONO}`; g.fillText(`${p.index} / ${String(projects.length).padStart(2, '0')}  ·  ${p.kind.toUpperCase()}`, 90, 190);
  g.fillStyle = '#f2ebde'; g.font = `300 104px ${SERIF}`;
  const ty = wrap(g, p.title, 90, 310, 760, 108);
  g.fillStyle = 'rgba(242,235,222,.68)'; g.font = `400 30px ${SANS}`;
  const ly = wrap(g, p.lead, 90, ty + 30, 700, 44);
  g.font = `500 19px ${MONO}`;
  let x = 90, y = ly + 36;
  p.stack.slice(0, 5).forEach((s) => {
    const w = g.measureText(s).width + 34;
    if (x + w > 820) { x = 90; y += 54; }
    g.strokeStyle = 'rgba(217,163,91,.55)'; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(x, y - 27, w, 40, 20); g.stroke();
    g.fillStyle = 'rgba(242,235,222,.85)'; g.fillText(s, x + 17, y);
    x += w + 12;
  });
  /* the real capture, framed like a window */
  const im = imgs[shots[i]];
  const fx = 940, fy = 230, fw = 880, fh = 560;
  g.fillStyle = '#151311'; g.beginPath(); g.roundRect(fx, fy, fw, fh, 16); g.fill();
  g.strokeStyle = 'rgba(242,235,222,.14)'; g.lineWidth = 2; g.stroke();
  g.save(); g.beginPath(); g.roundRect(fx + 8, fy + 8, fw - 16, fh - 16, 10); g.clip();
  if (im && im.complete && im.naturalWidth) {
    if (shots[i] === 'aqua') {
      g.fillStyle = '#0e0d0c'; g.fillRect(fx, fy, fw, fh);
      const s = Math.min((fh - 40) / im.naturalHeight, (fw - 40) / im.naturalWidth) * 1.0;
      g.drawImage(im, fx + (fw - im.naturalWidth * s) / 2, fy + (fh - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
    } else {
      g.drawImage(im, fx + 8, fy + 8, fw - 16, fh - 16);
    }
  } else { g.fillStyle = '#1b1815'; g.fillRect(fx, fy, fw, fh); }
  g.restore();
  g.restore();
}

export function drawMonitor(g: CanvasRenderingContext2D, W: number, H: number, pos: number) {
  g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W * 0.7, H * 0.3, 50, W * 0.7, H * 0.3, W * 0.8);
  gr.addColorStop(0, 'rgba(217,163,91,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  /* window bar */
  g.fillStyle = 'rgba(242,235,222,.06)'; g.fillRect(0, 0, W, 64);
  ['#c9674a', '#d9a35b', '#8aa07a'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(46 + k * 34, 32, 9, 0, 6.3); g.fill(); });
  g.fillStyle = 'rgba(242,235,222,.5)'; g.font = `500 20px ${MONO}`; g.fillText('selected-work — pranav.dev', W / 2 - 150, 39);
  const n = projects.length;
  const a = Math.floor(pos), f = pos - a;
  const e = f * f * (3 - 2 * f);
  /* one slide leaves completely before the next arrives, so text never overlaps */
  const out = 1 - Math.min(1, e * 2), inn = Math.max(0, e * 2 - 1);
  if (out > 0.01) slide(g, Math.min(a, n - 1), -e * 160, out, W, H);
  if (a + 1 < n && inn > 0.01) slide(g, a + 1, (1 - e) * 160, inn, W, H);
  /* progress ticks */
  for (let k = 0; k < n; k++) { g.fillStyle = k === Math.round(pos) ? '#d9a35b' : 'rgba(242,235,222,.2)'; g.fillRect(90 + k * 62, H - 84, 46, 4); }
}

export function drawNotebook(g: CanvasRenderingContext2D, W: number, H: number, reveal: number) {
  g.fillStyle = '#efe6d3'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,96,60,.18)'; g.lineWidth = 2;
  for (let y = 150; y < H; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(190,90,60,.35)'; g.beginPath(); g.moveTo(110, 0); g.lineTo(110, H); g.stroke();
  g.fillStyle = '#3b2f22'; g.font = `500 22px ${MONO}`; g.fillText('RESEARCH · AQUASWEEP DETECTOR', 150, 80);
  g.font = `300 70px ${SERIF}`; g.fillText('How well does it see?', 150, 160);
  metrics.forEach((m, i) => {
    const y = 250 + i * 118;
    const k = Math.min(1, Math.max(0, reveal * 1.4 - i * 0.14));
    g.fillStyle = '#3b2f22'; g.font = `500 24px ${MONO}`; g.fillText(m.k.toUpperCase(), 150, y);
    g.fillStyle = 'rgba(59,47,34,.14)'; g.fillRect(150, y + 18, 560, 12);
    g.fillStyle = '#a8602c'; g.fillRect(150, y + 18, 560 * (m.v / 100) * k, 12);
    g.fillStyle = '#2a2018'; g.font = `300 66px ${SERIF}`;
    g.fillText((m.v * k).toFixed(m.v % 1 ? 2 : 0), 760, y + 30);
  });
  g.fillStyle = 'rgba(59,47,34,.6)'; g.font = `italic 400 24px ${SERIF}`;
  g.fillText('Reported evaluation figures · 75 ms per frame on the Pi', 150, H - 70);
}

export function drawRegistry(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#7a2e2a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(217,163,91,.7)'; g.lineWidth = 3; g.strokeRect(36, 36, W - 72, H - 72);
  g.fillStyle = '#e8c88f'; g.textAlign = 'center';
  g.font = `500 22px ${MONO}`; g.fillText('REGISTERED DESIGN', W / 2, 170);
  g.font = `300 70px ${SERIF}`; g.fillText('Floating waste', W / 2, 300); g.fillText('collection boat', W / 2, 380);
  g.font = `500 26px ${MONO}`; g.fillText('No. 512756-001 · Class 12-06', W / 2, 500);
  g.font = `italic 300 34px ${SERIF}`; g.fillText('9 August 2026', W / 2, 570);
  g.textAlign = 'left';
}

export function drawNote(g: CanvasRenderingContext2D, W: number, H: number, i: number) {
  const t = timeline[i];
  g.fillStyle = ['#e9c46a', '#e4d6b5', '#d8b08a', '#cfd5b0', '#e0b8a0'][i % 5]; g.fillRect(0, 0, W, H);
  g.fillStyle = '#3a2c1c'; g.font = `500 20px ${MONO}`; g.fillText(t.when.toUpperCase(), 34, 52);
  g.font = `400 40px ${SERIF}`; wrap(g, t.title, 34, 110, W - 68, 46);
  g.font = `400 21px ${SANS}`; g.fillStyle = 'rgba(58,44,28,.78)'; wrap(g, t.fact, 34, H - 70, W - 68, 28);
}

export function drawCard(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#141210'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(217,163,91,.6)'; g.lineWidth = 2; g.strokeRect(24, 24, W - 48, H - 48);
  g.fillStyle = '#f2ebde'; g.font = `300 78px ${SERIF}`; g.fillText('Pranav', 70, 170); g.fillText('Deokar', 70, 250);
  g.fillStyle = '#d9a35b'; g.font = `500 20px ${MONO}`; g.fillText('COMPUTER ENGINEER', 70, 320);
  g.fillStyle = 'rgba(242,235,222,.75)'; g.font = `400 24px ${SANS}`; g.fillText(identity.email, 70, 440);
  g.fillText('pranavdeokar.in', 70, 480);
}
