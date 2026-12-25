import { projects, metrics, timeline, stack, capabilities, identity, resumes, deck } from '../data/content';

/**
 * The whole portfolio is one camera rail through a single room.
 * A plan is a list of poses. Each pose has a travel (the camera and the objects
 * ease towards it) and a hold (the object is open and being read). Object state
 * (monitor slide, book page, lid, phone) is a set of numeric channels that ease
 * between poses, so "opening", "turning a page" and "putting it back" are the
 * same mechanism as the camera move.
 */
export type V3 = [number, number, number];
export type Chan = 'board' | 'mon' | 'monOn' | 'nb' | 'reg' | 'wall' | 'shelf' | 'lap' | 'phone' | 'deck';
export type CardLink = { label: string; href?: string; inspect?: { src: string; alt: string }; copy?: string };
export type Stat = { v: number; d: number; l: string; s?: string };
export type Card = { kicker: string; title: string; text: string; chips?: readonly string[]; stats?: Stat[]; links?: CardLink[]; fine?: string; hero?: boolean };
export type Doc = { id: string; title: string; issuer?: string; description?: string; image?: string; link?: string; date?: string };
export type PageSpec =
  | { kind: 'design' }
  | { kind: 'icip' }
  | { kind: 'doc'; doc: Doc };

export type Pose = { stop: string; cam: [V3, V3]; travel: number; hold: number; ch: Partial<Record<Chan, number>>; card?: Card };
export type PlanPose = Pose & { start: number; end: number; chv: Record<Chan, number>; arc: number };
export type Plan = {
  poses: PlanPose[];
  total: number;
  stops: { id: string; label: string; at: number; end: number }[];
  pages: PageSpec[]; // registry pages, in reading order
  sheets: number; // registry sheets after the cover
};

export const roomChapters = [
  { id: 'home', label: 'The room' },
  { id: 'about', label: 'Photo frame' },
  { id: 'capabilities', label: 'Whiteboard' },
  { id: 'work', label: 'Monitor' },
  { id: 'research', label: 'Notebook' },
  { id: 'evidence', label: 'Registry book' },
  { id: 'journey', label: 'Wall' },
  { id: 'stack', label: 'Shelf' },
  { id: 'cards', label: 'Card box' },
  { id: 'code', label: 'Laptop' },
  { id: 'contact', label: 'Phone' },
] as const;

const DEF: Record<Chan, number> = { board: -5, mon: 0, monOn: 0, nb: 0, reg: 0, wall: -5, shelf: -5, lap: 0, phone: 0, deck: -5 };

export const sm = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const shelfX = (i: number) => -2.78 + 0.1 + i * 0.212;
export const noteXY: [number, number, number][] = [[1.55, 1.62, 0.05], [2.15, 1.3, -0.06], [2.75, 1.66, 0.04], [3.35, 1.32, -0.05], [3.95, 1.6, 0.06]];

export function buildPlan(docsIn: Doc[]): Plan {
  const docs = docsIn.slice(0, 12);
  const pages: PageSpec[] = [{ kind: 'design' }, { kind: 'icip' }, ...docs.map((doc) => ({ kind: 'doc' as const, doc }))];
  const J = Math.ceil(pages.length / 2); // sheets after the cover
  const S = J + 1; // flips including the cover
  const out: Pose[] = [];
  const STOP = 78, STEP = 38, H = 34;

  /* 0. the room */
  out.push({
    stop: 'home', cam: [[1.1, 1.75, 6.9], [-1.55, 0.95, -0.4]], travel: 0, hold: 70, ch: {},
    card: { hero: true, kicker: identity.role, title: identity.name, text: identity.line + '. Every object in this room is a chapter of the portfolio. Scroll to walk through it.' },
  });

  /* 0b. the photo frame: about */
  out.push({
    stop: 'about', cam: [[2.46, 0.5, 0.16], [2.55, 0.2, -0.8]], travel: STOP, hold: 64, ch: {},
    card: { kicker: 'About', title: identity.fullName, text: 'Computer engineering student at Sanjivani College of Engineering, Kopargaon (SPPU), AI/ML Honours, CGPA 8.98. Data engineering intern at Celebal Technologies in summer 2026. Based near Kopargaon.' },
  });

  /* 1. whiteboard: capabilities */
  capabilities.forEach((c, i) => out.push({
    stop: 'capabilities', cam: [[-0.3 + i * 0.15, 2.0, 1.9], [-0.1 + i * 0.05, 2.45, -1.4]], travel: i ? STEP : STOP, hold: H, ch: { board: i },
    card: { kicker: `What I build · ${c.n} / 05`, title: c.title, text: c.text + ' Proof: ' + c.proof + '.', chips: c.tags.split(' · ') },
  }));

  /* 2. monitor: projects */
  projects.forEach((p, i) => out.push({
    stop: 'work', cam: [[0, 0.99, 1.85], [0, 0.98, -0.5]], travel: i ? STEP : STOP, hold: H + (p.id === 'nexus' ? 32 : 8), ch: { mon: i, monOn: 1 },
    card: {
      kicker: `${p.index} / ${String(projects.length).padStart(2, '0')} · ${p.kind}`, title: p.title, text: p.lead + ' ' + p.note, chips: p.stack,
      ...(p.id === 'nexus' ? { stats: [{ v: 7, d: 0, l: 'Task families' }, { v: 3, d: 0, l: 'Verifier levels' }, { v: 7, d: 0, l: 'Audit probes' }] } : {}),
      links: [
        ...(p.id === 'nexus' ? [{ label: 'Methodology ↗', href: 'https://github.com/pranav-deokar/nexus-agent-eval/blob/main/docs/methodology.md' }] : []),
        ...(p.live ? [{ label: 'Live site ↗', href: p.live }] : []),
        ...(p.repo ? [{ label: 'Source ↗', href: p.repo }] : []),
      ],
    },
  }));

  /* 3. notebook: research */
  const m = (k: string) => metrics.find((x) => x.k === k)!.v;
  const nbCam: [V3, V3] = [[1.16, 1.42, 1.6], [1.2, 0.05, 0.46]];
  out.push({ stop: 'research', cam: nbCam, travel: STOP, hold: H - 8, ch: { nb: 0, monOn: 0 }, card: { kicker: 'In the notebook', title: 'Measured, not claimed.', text: 'The research behind AquaSweep: how well does the detector see, and how honestly can that be reported?' } });
  out.push({ stop: 'research', cam: nbCam, travel: STEP, hold: H, ch: { nb: 1 }, card: { kicker: 'Accepted · ICIP 2027 · oral presentation', title: 'Detection-to-Retrieval Analysis and Domain Adaptation', text: 'For Floating-Waste Collection. VIT Pune, 25–27 February 2027, Sensors and IoT track. Accepted, not yet published.' } });
  out.push({ stop: 'research', cam: nbCam, travel: STEP, hold: H + 6, ch: { nb: 2 }, card: { kicker: 'Reported evaluation figures', title: 'Intelligence, measured.', text: 'Precision, recall and F1 from the detector’s evaluation, with mAP at two overlap settings.', stats: [{ v: m('Precision'), d: 2, l: 'Precision', s: '%' }, { v: m('Recall'), d: 0, l: 'Recall', s: '%' }, { v: m('F1 score'), d: 2, l: 'F1 score', s: '%' }, { v: m('mAP@0.50'), d: 0, l: 'mAP@0.50', s: '%' }] } });
  out.push({ stop: 'research', cam: nbCam, travel: STEP, hold: H, ch: { nb: 3 }, card: { kicker: 'Speed and honesty', title: 'What this is not.', text: 'These are model-evaluation figures, not a measured autonomous retrieval rate. Field trials have not been carried out yet.', stats: [{ v: 75, d: 0, l: 'Latency per frame', s: 'ms' }, { v: 13.33, d: 2, l: 'Frames per second', s: 'fps' }] } });

  /* 4. registry book: documented record */
  const regCam = (n: number): [V3, V3] => [[2.12, 1.12, 0.9], [2.28, 0.05, 0.0]];
  out.push({ stop: 'evidence', cam: regCam(0), travel: STOP, hold: H - 8, ch: { reg: 0, nb: 0 }, card: { kicker: 'The red book', title: 'The documented record.', text: 'A registered design, an accepted paper and every certificate and recognition, kept in one place.' } });
  const pg = (i: number) => pages[i];
  const pgTitle = (s?: PageSpec) => (!s ? '' : s.kind === 'design' ? 'Registered industrial design' : s.kind === 'icip' ? 'ICIP 2027 acceptance' : s.doc.title);
  const pgLinks = (s?: PageSpec): CardLink[] => (!s || s.kind !== 'doc' ? [] : [
    ...(s.doc.image && !/\.(pdf|mp4|webm|mov)(\?|$)/i.test(s.doc.image) ? [{ label: 'Inspect · ' + s.doc.title.slice(0, 28), inspect: { src: s.doc.image, alt: s.doc.title } }] : []),
    ...(s.doc.link ? [{ label: 'Original ↗', href: s.doc.link }] : []),
  ]);
  const lastN = pages.length % 2 === 0 ? S : S - 1; // no spread of two blank pages
  for (let n = 1; n <= lastN; n++) {
    const L = n === 1 ? undefined : pg(2 * n - 3), R = pg(2 * n - 2);
    const titles = [pgTitle(L), pgTitle(R)].filter(Boolean);
    const which = [L, R].filter(Boolean) as PageSpec[];
    const first = which[0];
    out.push({
      stop: 'evidence', cam: regCam(n), travel: STEP, hold: H + 4, ch: { reg: n },
      card: {
        kicker: `Page spread ${n} / ${lastN}`,
        title: titles.join('  ·  '),
        text: which.length === 0 ? 'More is added as it is earned.' : which.map((s) => (s.kind === 'design' ? 'Floating waste collection boat. No. 512756-001, Class 12-06, registered 9 August 2026 and jointly registered with the team and guide.' : s.kind === 'icip' ? 'Oral presentation at VIT Pune, 25–27 February 2027, Sensors and IoT track. Accepted, not yet published.' : [s.doc.issuer, s.doc.date, s.doc.description].filter(Boolean).join(' · ') || 'Certificate.')).join(' '),
        links: which.flatMap(pgLinks),
        ...(first ? {} : {}),
      },
    });
  }

  /* 5. wall: journey */
  timeline.forEach((t, i) => {
    const [x, y] = noteXY[i];
    out.push({
      stop: 'journey', cam: [[x + 0.1, y, 0.0], [x, y, -1.43]], travel: i ? STEP : STOP, hold: H - 6, ch: { wall: i, reg: lastN },
      card: { kicker: `${t.when} · ${t.type}`, title: t.title, text: t.body, chips: [t.fact] },
    });
  });

  /* 6. shelf: stack */
  stack.forEach((g, i) => {
    const cx = shelfX(i);
    out.push({
      stop: 'stack', cam: [[cx + 0.05, 1.98, 0.6], [cx, 1.88, -1.0]], travel: i ? 38 : STOP, hold: H - 8, ch: i ? { shelf: i } : { shelf: i, wall: 9 },
      card: { kicker: `The stack · 0${i + 1} / 0${stack.length}`, title: g.group, text: 'One book per discipline, pulled from the shelf.', chips: g.items },
    });
  });

  /* 6b. card box: rights, recognition and the rest */
  deck.forEach((c, i) => out.push({
    stop: 'cards', cam: [[-2.68, 0.86, 0.46], [-2.72, 0.46, -0.62]], travel: i ? 30 : STOP, hold: i < 2 ? 30 : 24, ch: i ? { deck: i } : { deck: i, shelf: 11 },
    card: { kicker: c.kicker, title: c.title, text: c.text, links: c.links },
  }));

  /* 7. laptop: code */
  out.push({
    stop: 'code', cam: [[-0.85, 0.72, 1.45], [-1.3, 0.4, 0.4]], travel: STOP, hold: 80, ch: { lap: 1, shelf: 11, deck: -5 },
    card: { kicker: 'On the laptop · development record', title: 'The work continues.', text: 'Public GitHub activity, read live from GitHub. Nothing here is edited.', links: [{ label: '@pranav-deokar ↗', href: identity.github }] },
  });

  /* 8. phone: contact */
  out.push({
    stop: 'contact', cam: [[-0.3, 0.6, 2.1], [-0.3, 0.5, 1.5]], travel: STOP, hold: 150, ch: { phone: 1, lap: 0 },
    card: {
      kicker: 'Pick up the phone', title: 'Say hello.', text: 'Open to AI/ML, data science, analytics engineering and AI-native software roles. Everything on the phone is tappable.',
      links: [
        { label: identity.email, href: 'mailto:' + identity.email },
        { label: 'LinkedIn ↗', href: identity.linkedin },
        { label: 'GitHub ↗', href: identity.github },
        { label: 'Copy email', copy: identity.email },
        ...resumes.map((r) => ({ label: 'Résumé · ' + r.label + ' ↓', href: '/api/resume-download/' + r.k })),
      ],
      fine: '3D models via the Khronos glTF Sample Assets: Anisotropy Barn Lamp © 2023 Wayfair (CC BY 4.0); Chronograph Watch, graphiccompressor via Eric Chadwick (CC BY 4.0); Diffuse Transmission Plant, Rico Cilliers (CC0); BoomBox, Microsoft (CC0).',
    },
  });

  /* resolve timeline */
  let cursor = 0;
  const chv: Record<Chan, number> = { ...DEF };
  const poses: PlanPose[] = out.map((p, i) => {
    Object.assign(chv, p.ch);
    const start = cursor, end = cursor + p.travel + p.hold;
    cursor = end;
    const prev = out[i - 1];
    let arc = 0;
    if (prev && prev.stop !== p.stop) {
      const a = prev.cam[0], b = p.cam[0];
      arc = Math.min(0.9, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 0.2);
    }
    return { ...p, start, end, chv: { ...chv }, arc };
  });
  const stops: Plan['stops'] = [];
  poses.forEach((p) => {
    const at = p.start + p.travel;
    const last = stops[stops.length - 1];
    if (!last || last.id !== p.stop) {
      if (last) last.end = at;
      stops.push({ id: p.stop, label: roomChapters.find((c) => c.id === p.stop)?.label || p.stop, at: p.stop === 'home' ? 0 : at, end: 0 });
    }
  });
  stops[stops.length - 1].end = cursor;
  return { poses, total: cursor, stops, pages, sheets: J };
}

export type Eval = { k: number; e: number; from: PlanPose; to: PlanPose; ch: Record<Chan, number>; pos: V3; tgt: V3; arc: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function evalPlan(plan: Plan, x: number): Eval {
  const ps = plan.poses;
  let k = ps.length - 1;
  for (let i = 0; i < ps.length; i++) if (x < ps[i].end) { k = i; break; }
  const to = ps[k], from = ps[Math.max(0, k - 1)];
  const f = to.travel > 0 ? cl((x - to.start) / to.travel) : 1;
  const e = k === 0 ? 1 : sm(f);
  const ch = {} as Record<Chan, number>;
  (Object.keys(DEF) as Chan[]).forEach((c) => { ch[c] = k === 0 ? to.chv[c] : lerp(from.chv[c], to.chv[c], e); });
  const pos: V3 = [0, 0, 0], tgt: V3 = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    pos[i] = k === 0 ? to.cam[0][i] : lerp(from.cam[0][i], to.cam[0][i], e);
    tgt[i] = k === 0 ? to.cam[1][i] : lerp(from.cam[1][i], to.cam[1][i], e);
  }
  const arc = k === 0 ? 0 : Math.sin(Math.PI * e) * to.arc;
  return { k, e, from, to, ch, pos, tgt, arc };
}

/** Card visibility 0..1 for every pose: a card appears as its pose arrives and leaves as the next one starts. */
export function cardOpacity(plan: Plan, x: number, out: number[]) {
  const ps = plan.poses;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], nx = ps[i + 1];
    const inA = p.start + p.travel * (i === 0 ? 0 : 0.62), inB = p.start + p.travel + Math.min(10, p.hold * 0.25);
    const outA = nx ? nx.start + nx.travel * 0.04 : p.end + 999, outB = nx ? nx.start + nx.travel * 0.34 : p.end + 999;
    const a = i === 0 && x < 6 ? 1 : cl((x - inA) / Math.max(1, inB - inA));
    const b = 1 - cl((x - outA) / Math.max(1, outB - outA));
    out[i] = sm(a) * sm(b);
  }
}
