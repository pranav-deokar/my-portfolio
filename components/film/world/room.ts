import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { evalPlan, sm, cl, shelfX, noteXY, type Plan, type Doc } from './plan';
import * as P from './pages';
import { stack, timeline, media, identity, deck } from '../data/content';

export type RoomCb = {
  onNav: (id: string) => void;
  onInspect: (src: string, alt: string) => void;
  onHover: (label: string | null) => void;
};
export type RoomData = { docs: Doc[]; activity: P.Activity; socials: P.Social[]; failed: boolean };
export type RoomApi = {
  update: (x: number, ptr: { x: number; y: number }, t: number, dt: number) => void;
  render: () => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
  move: (cx: number, cy: number) => void;
  click: (cx: number, cy: number) => void;
  setActivity: (a: P.Activity, failed: boolean) => void;
  loaded: () => boolean;
};

let ANI = 8, PS = 1.5;
/** A canvas texture drawn in logical units and stored at s x resolution, so text and lines stay sharp up close. */
function ct(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true, s = 1) {
  const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  const g = c.getContext('2d')!; g.scale(s, s); draw(g);
  const t = new THREE.CanvasTexture(c); t.anisotropy = ANI; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return { c, g, t };
}

function woodTex(base = '#4a3220') {
  return ct(1024, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 520; i++) {
      const y = Math.random() * 512, l = 200 + Math.random() * 800, x = Math.random() * 1024;
      g.strokeStyle = `rgba(${20 + Math.random() * 40},${12 + Math.random() * 20},6,${0.08 + Math.random() * 0.16})`; g.lineWidth = 0.6 + Math.random() * 2;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (Math.random() - 0.5) * 8, x + l * 0.6, y + (Math.random() - 0.5) * 8, x + l, y + (Math.random() - 0.5) * 5); g.stroke();
    }
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,220,170,${Math.random() * 0.035})`; g.fillRect(Math.random() * 1024, Math.random() * 512, 90 + Math.random() * 300, 1 + Math.random() * 2); }
  }).t;
}

/* ───────── a page of a book: one canvas, a normal and a mirrored texture ───────── */
class Page {
  c: HTMLCanvasElement; g: CanvasRenderingContext2D; t: THREE.CanvasTexture; tm?: THREE.CanvasTexture;
  inspect?: { src: string; alt: string };
  constructor(public draw: (g: CanvasRenderingContext2D) => void) {
    this.c = document.createElement('canvas'); this.c.width = Math.round(P.PW * PS); this.c.height = Math.round(P.PH * PS); this.g = this.c.getContext('2d')!; this.g.scale(PS, PS);
    draw(this.g);
    this.t = new THREE.CanvasTexture(this.c); this.t.anisotropy = ANI; this.t.colorSpace = THREE.SRGBColorSpace;
  }
  mirror() {
    if (!this.tm) { this.tm = new THREE.CanvasTexture(this.c); this.tm.anisotropy = ANI; this.tm.colorSpace = THREE.SRGBColorSpace; this.tm.wrapS = THREE.RepeatWrapping; this.tm.repeat.x = -1; this.tm.offset.x = 1; }
    return this.tm;
  }
  redraw(d = this.draw) { d(this.g); this.t.needsUpdate = true; if (this.tm) this.tm.needsUpdate = true; }
}

/* ───────── a hinged book whose pages turn with a continuous position ───────── */
class Book {
  group = new THREE.Group(); pivot = new THREE.Group(); leftG = new THREE.Group();
  flipGeo: THREE.PlaneGeometry; bx: Float32Array; bz: Float32Array;
  fMat: THREE.MeshStandardMaterial; bMat: THREE.MeshStandardMaterial; rMat: THREE.MeshStandardMaterial; lMat: THREE.MeshStandardMaterial;
  flipF: THREE.Mesh; flipB: THREE.Mesh; right: THREE.Mesh; left: THREE.Mesh;
  curL?: Page; curR?: Page; key = '';
  constructor(public w: number, public h: number, public thick: number, public sheets: { front: Page; back: Page }[], public rightEnd: Page, board: string) {
    const mk = (m: THREE.Material, geo: THREE.BufferGeometry) => { const x = new THREE.Mesh(geo, m); x.receiveShadow = true; return x; };
    const planeFlat = (w2: number, off: number) => { const g = new THREE.PlaneGeometry(w2, h); g.rotateX(-Math.PI / 2); g.translate(off, 0, 0); return g; };
    const mat = () => new THREE.MeshStandardMaterial({ roughness: 0.9, color: '#b9b0a0' });
    this.rMat = mat(); this.lMat = mat(); this.fMat = mat(); this.bMat = mat(); this.bMat.side = THREE.BackSide;
    this.right = mk(this.rMat, planeFlat(w, w / 2)); this.right.position.y = 0.0015;
    this.left = mk(this.lMat, planeFlat(w, -w / 2)); this.left.position.y = 0.0015; this.leftG.add(this.left);
    const paperM = new THREE.MeshStandardMaterial({ color: '#d9ceb5', roughness: 0.95 });
    const boardM = new THREE.MeshStandardMaterial({ color: board, roughness: 0.6 });
    const blockR = mk(paperM, new THREE.BoxGeometry(w - 0.004, thick, h - 0.004)); blockR.position.set(w / 2, -thick / 2 - 0.002, 0);
    const blockL = mk(paperM, new THREE.BoxGeometry(w - 0.004, thick, h - 0.004)); blockL.position.set(-w / 2, -thick / 2 - 0.002, 0); this.leftG.add(blockL);
    const bR = mk(boardM, new THREE.BoxGeometry(w + 0.014, 0.009, h + 0.014)); bR.position.set(w / 2, -thick - 0.0065, 0);
    const bL = mk(boardM, new THREE.BoxGeometry(w + 0.014, 0.009, h + 0.014)); bL.position.set(-w / 2, -thick - 0.0065, 0); this.leftG.add(bL);
    [blockR, blockL, bR, bL].forEach((m) => { m.castShadow = true; });
    this.flipGeo = new THREE.PlaneGeometry(w, h, 18, 1); this.flipGeo.rotateX(-Math.PI / 2); this.flipGeo.translate(w / 2, 0, 0);
    const pa = this.flipGeo.attributes.position as THREE.BufferAttribute;
    this.bx = new Float32Array(pa.count); this.bz = new Float32Array(pa.count);
    for (let i = 0; i < pa.count; i++) { this.bx[i] = pa.getX(i); this.bz[i] = pa.getZ(i); }
    this.flipF = mk(this.fMat, this.flipGeo); this.flipB = mk(this.bMat, this.flipGeo);
    this.flipF.castShadow = true; this.flipB.castShadow = false; this.flipF.visible = this.flipB.visible = false;
    this.pivot.add(this.right, this.leftG, blockR, bR, this.flipF, this.flipB);
    this.group.add(this.pivot);
    this.set(0);
  }
  set(pos: number) {
    const S = this.sheets.length;
    let n = Math.floor(pos + 1e-6), f = pos - n; if (n >= S) { n = S; f = 0; } if (f < 1e-4) f = 0;
    const e = sm(cl(pos));
    this.pivot.position.x = -(this.w / 2) * (1 - e); this.leftG.scale.x = Math.max(1e-3, e);
    this.leftG.visible = e > 0.002;
    const L = n >= 1 ? this.sheets[n - 1].back : undefined;
    const R = n < S ? (f > 0 ? (this.sheets[n + 1]?.front ?? this.rightEnd) : this.sheets[n].front) : this.rightEnd;
    const key = `${n}|${f > 0 ? 1 : 0}`;
    if (key !== this.key) {
      this.key = key;
      this.curL = L; this.curR = R;
      this.rMat.map = R.t; this.rMat.needsUpdate = true;
      this.left.visible = !!L; if (L) { this.lMat.map = L.t; this.lMat.needsUpdate = true; }
      if (f > 0 && n < S) { this.fMat.map = this.sheets[n].front.t; this.bMat.map = this.sheets[n].back.mirror(); this.fMat.needsUpdate = true; this.bMat.needsUpdate = true; }
    }
    const flying = f > 0 && n < S;
    this.flipF.visible = this.flipB.visible = flying;
    if (flying) {
      const th = Math.PI * sm(f), curl = 0.55, pa = this.flipGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) {
        const x0 = this.bx[i], a = th - curl * Math.sin(th) * (x0 / this.w);
        pa.setXYZ(i, x0 * Math.cos(a), x0 * Math.sin(a) + 0.004, this.bz[i]);
      }
      pa.needsUpdate = true; this.flipGeo.computeVertexNormals(); this.flipGeo.computeBoundingSphere();
    }
  }
}

export function createRoom(host: HTMLElement, W: number, H: number, plan: Plan, data: RoomData, cb: RoomCb): RoomApi {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const coarse = matchMedia('(pointer: coarse)').matches;
  const dpr = window.devicePixelRatio || 1;
  /* render at the screen's native density (never below 1.3x), so nothing is ever upscaled; ?q=max pins it */
  const pinned = /[?&]q=max\b/.test(location.search);
  const basePR = coarse ? Math.min(Math.max(dpr, 1.25), 2.5) : Math.min(Math.max(dpr, 1.3), 2);
  const floorPR = Math.min(basePR, Math.max(1.25, Math.min(dpr, 1.5)));
  renderer.setPixelRatio(basePR);
  ANI = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  PS = coarse ? 1.2 : 1.5;
  const Q = coarse
    ? { scr: 1, board: 1, note: 1, spine: 1.5, cover: 1, phone: 1.5, lap: 1.25, card: 1.5 }
    : { scr: 1.34, board: 1.25, note: 1.34, spine: 2, cover: 1.5, phone: 2, lap: 1.6, card: 2 };
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'room-gl'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3;
  const BG = '#0b0807';
  scene.background = new THREE.Color(BG); scene.fog = new THREE.FogExp2(BG, 0.052);
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 60);
  let disposed = false, pending = 0, lowered = false, frames = 0, ema = 0.016;

  /* ───────── light ───────── */
  scene.add(new THREE.HemisphereLight('#4a3626', '#120c08', 0.8));
  const lampPos = new THREE.Vector3(-1.72, 1.0, -0.42);
  const spot = new THREE.SpotLight('#ffb468', 46, 10, 0.66, 0.9, 1.5);
  spot.position.copy(lampPos); spot.target.position.set(-0.2, 0, 0.2);
  spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; spot.shadow.radius = 5;
  scene.add(spot, spot.target);
  const bulb = new THREE.PointLight('#ff9d4d', 4, 4, 1.8); bulb.position.copy(lampPos); scene.add(bulb);
  const screenLight = new THREE.PointLight('#ffd9a8', 0, 3.5, 1.6); screenLight.position.set(0, 0.95, 0.1); scene.add(screenLight);
  const front = new THREE.DirectionalLight('#ffcf9a', 0.4); front.position.set(-2, 3, 5); scene.add(front);
  const rim = new THREE.DirectionalLight('#c98a4a', 0.5); rim.position.set(3, 3, -3); scene.add(rim);
  const pend = new THREE.SpotLight('#ffc17a', 14, 9, 0.7, 0.9, 1.5); pend.position.set(2.1, 2.9, 1.3); pend.target.position.set(2.0, 0, 0.1); scene.add(pend, pend.target);
  const pl = (c: string, i: number, d: number, x: number, y: number, z: number) => { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l); return l; };
  pl('#ffcf99', 6, 5, 0, 3.0, -0.7); pl('#ffcf99', 6, 5, 2.8, 2.6, -0.7); pl('#ffcf99', 5, 4, -1.9, 2.5, 0.0);

  /* ───────── room ───────── */
  const plaster = ct(1024, 1024, (g) => {
    g.fillStyle = '#3a2c21'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,225,185' : '0,0,0'},${Math.random() * 0.035})`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 6, 2 + Math.random() * 6); }
  });
  plaster.t.wrapS = plaster.t.wrapT = THREE.RepeatWrapping; plaster.t.repeat.set(4, 2);
  const wallMat = new THREE.MeshStandardMaterial({ map: plaster.t, roughness: 1, color: '#c9b49c' });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallMat); wall.position.set(0, 2.9, -1.46); wall.receiveShadow = true; scene.add(wall);
  const sideL = wall.clone(); sideL.geometry = new THREE.PlaneGeometry(10, 8); sideL.position.set(-5.2, 2.9, 2.5); sideL.rotation.y = Math.PI / 2; scene.add(sideL);
  const sideR = sideL.clone(); sideR.position.x = 5.2; sideR.rotation.y = -Math.PI / 2; scene.add(sideR);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ color: '#1a120d', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 2); scene.add(ceil);
  const floorWood = woodTex('#3a281a'); floorWood.wrapS = floorWood.wrapT = THREE.RepeatWrapping; floorWood.repeat.set(4, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ map: floorWood, roughness: 0.45, color: '#b89270' }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.92, 2); floor.receiveShadow = true; scene.add(floor);
  const rugT = ct(1024, 640, (g) => {
    g.fillStyle = '#5a1f1c'; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = '#d9a35b'; g.lineWidth = 6; g.strokeRect(30, 30, 964, 580); g.lineWidth = 2; g.strokeRect(54, 54, 916, 532);
    for (let i = 0; i < 9; i++) { g.save(); g.translate(512, 320); g.rotate(i * 0.35); g.strokeStyle = `rgba(217,163,91,${0.22 - i * 0.015})`; g.lineWidth = 3; g.strokeRect(-380 + i * 22, -190 + i * 12, 760 - i * 44, 380 - i * 24); g.restore(); }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; g.fillRect(Math.random() * 1024, Math.random() * 640, 2, 2); }
  });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.25), new THREE.MeshStandardMaterial({ map: rugT.t, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, -0.915, 1.5); rug.receiveShadow = true; scene.add(rug);
  const wood = woodTex(); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(1.4, 1);
  const woodM = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.5, metalness: 0.02, color: '#c9a37a' });
  const darkM = new THREE.MeshStandardMaterial({ color: '#191614', roughness: 0.45, metalness: 0.6 });
  const matte = (c: string, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, o: { ry?: number; rx?: number; rz?: number; shadow?: boolean } = {}, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); m.castShadow = o.shadow !== false; m.receiveShadow = true; parent.add(m); return m;
  };
  const pick: THREE.Object3D[] = [];
  const tag = (o: THREE.Object3D, stop: string) => { o.userData.stop = stop; pick.push(o); return o; };

  /* wainscot and skirting behind the desk */
  mk(new THREE.BoxGeometry(16, 1.9, 0.06), woodM, 0, 0.03, -1.43);
  mk(new THREE.BoxGeometry(16, 0.06, 0.1), matte('#2b1c12', 0.5), 0, 0.99, -1.42);
  /* desk */
  const desk = mk(new RoundedBoxGeometry(6.6, 0.14, 2.7, 3, 0.03), woodM, 0, -0.07, 0); desk.castShadow = true;
  [[-3.1, 1.15], [3.1, 1.15], [-3.1, -1.15], [3.1, -1.15]].forEach(([x, z]) => mk(new THREE.BoxGeometry(0.12, 0.78, 0.12), woodM, x, -0.53, z));
  /* chair, pulled out */
  const chair = new THREE.Group(); chair.position.set(-1.05, -0.92, 2.75); chair.rotation.y = 0.55; scene.add(chair);
  const leather = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.5 });
  mk(new RoundedBoxGeometry(0.72, 0.12, 0.7, 3, 0.04), leather, 0, 0.52, 0, {}, chair);
  mk(new RoundedBoxGeometry(0.7, 0.9, 0.12, 3, 0.05), leather, 0, 1.0, 0.34, { rx: -0.1 }, chair);
  mk(new THREE.CylinderGeometry(0.04, 0.05, 0.42, 12), darkM, 0, 0.27, 0, {}, chair);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; mk(new THREE.BoxGeometry(0.46, 0.04, 0.05), darkM, Math.cos(a) * 0.23, 0.05, Math.sin(a) * 0.23, { ry: -a }, chair); }

  /* ───────── models ───────── */
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const place = (url: string, h: number, x: number, y: number, z: number, ry: number, stop?: string) => {
    pending++;
    loader.load(url, (gl) => {
      pending--; if (disposed) return;
      const g = new THREE.Group(), o = gl.scene; g.add(o);
      const b = new THREE.Box3().setFromObject(o); const k = h / (b.max.y - b.min.y); o.scale.multiplyScalar(k);
      b.setFromObject(o); o.position.y -= b.min.y; o.position.x -= (b.min.x + b.max.x) / 2; o.position.z -= (b.min.z + b.max.z) / 2;
      g.position.set(x, y, z); g.rotation.y = ry;
      g.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      scene.add(g); if (stop) tag(g, stop);
    }, undefined, () => { pending--; });
  };
  place('/models/AnisotropyBarnLamp.glb', 1.15, -1.9, 0, -0.55, 0.5);
  place('/models/ChronographWatch.glb', 0.3, 0.7, 0, 1.0, 0.5);
  place('/models/BoomBox.glb', 0.3, -1.18, 1.57, -1.25, 0.35);
  place('/models/DiffuseTransmissionPlant.glb', 1.5, 3.75, -0.92, -0.85, 0.8);
  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 20), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); bulbMesh.position.copy(lampPos); scene.add(bulbMesh);

  /* ───────── monitor: projects ───────── */
  const slides = new P.Slides(Q.scr);
  const mon = ct(P.SW, P.SH, () => {}, true, Q.scr);
  const screenMat = new THREE.MeshBasicMaterial({ map: mon.t, toneMapped: false });
  const monG = new THREE.Group(); scene.add(monG); tag(monG, 'work');
  mk(new RoundedBoxGeometry(2.0, 1.18, 0.07, 3, 0.025), darkM, 0, 0.98, -0.56, {}, monG);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.069), screenMat); screen.position.set(0, 0.985, -0.52); monG.add(screen);
  mk(new THREE.CylinderGeometry(0.05, 0.07, 0.42, 20), darkM, 0, 0.2, -0.6, {}, monG);
  mk(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 40), darkM, 0, 0.012, -0.55, {}, monG);
  /* keyboard and mouse */
  mk(new RoundedBoxGeometry(0.95, 0.03, 0.32, 2, 0.01), matte('#26221f', 0.5), 0, 0.015, 0.22, { rx: 0.02 });
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.052, 0.018, 0.052, 1, 0.006), matte('#3a342f', 0.5), 75);
  const mtx = new THREE.Matrix4(); let ki = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { mtx.setPosition(-0.42 + c * 0.06, 0.04, 0.12 + r * 0.056); keys.setMatrixAt(ki++, mtx); }
  keys.castShadow = true; keys.receiveShadow = true; scene.add(keys);
  mk(new RoundedBoxGeometry(0.09, 0.035, 0.14, 3, 0.03), matte('#2a2522', 0.45), 0.6, 0.02, 0.2);
  /* pencil cup */
  mk(new THREE.CylinderGeometry(0.06, 0.05, 0.13, 20), matte('#6b3b2a', 0.6), 1.12, 0.065, -0.8);
  for (let i = 0; i < 5; i++) mk(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 6), matte(i % 2 ? '#d9a35b' : '#c9674a', 0.5), 1.12 + (i - 2) * 0.012, 0.19, -0.8 + (i % 3 - 1) * 0.01, { rz: (i - 2) * 0.1 });
  /* mug + steam */
  mk(new THREE.CylinderGeometry(0.1, 0.085, 0.16, 32), matte('#e7ddc9', 0.4), -0.75, 0.08, 0.85);
  mk(new THREE.TorusGeometry(0.055, 0.012, 10, 20, Math.PI), matte('#e7ddc9', 0.4), -0.65, 0.09, 0.85, { rz: -Math.PI / 2 });
  mk(new THREE.CylinderGeometry(0.088, 0.088, 0.005, 28), matte('#2a160c', 0.2), -0.75, 0.156, 0.85, { shadow: false });
  const steamN = 38, steamP = new Float32Array(steamN * 3), steamS = new Float32Array(steamN);
  for (let i = 0; i < steamN; i++) steamS[i] = Math.random();
  const steamG = new THREE.BufferGeometry(); steamG.setAttribute('position', new THREE.BufferAttribute(steamP, 3));
  const steam = new THREE.Points(steamG, new THREE.PointsMaterial({ color: '#fff2dc', size: 0.09, map: ct(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false).t, transparent: true, opacity: 0.16, depthWrite: false })); steam.frustumCulled = false; scene.add(steam);
  /* left book stack */
  [['#6b3b2a', 0.5, 0.07], ['#3d4a3a', 0.46, 0.06], ['#8a6a3a', 0.52, 0.08], ['#2e2a28', 0.44, 0.05]].forEach(([c, w, h], i) => {
    mk(new RoundedBoxGeometry(w as number, h as number, 0.34, 1, 0.01), matte(c as string, 0.7), -2.55 + (i % 2) * 0.03, 0.04 + i * 0.07, 0.15, { ry: (i - 1.5) * 0.06 });
  });

  /* ───────── whiteboard: capabilities ───────── */
  const board = ct(P.BW, P.BH, (g) => P.drawBoard(g, -5), true, Q.board);
  const boardG = new THREE.Group(); scene.add(boardG); tag(boardG, 'capabilities');
  const boardMat = new THREE.MeshStandardMaterial({ map: board.t, roughness: 0.9, emissiveMap: board.t, emissive: '#ffffff', emissiveIntensity: 0.55 });
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), boardMat); bp.position.set(0, 2.45, -1.4); boardG.add(bp);
  const fr = matte('#2b1c12', 0.5);
  mk(new THREE.BoxGeometry(2.52, 0.07, 0.06), fr, 0, 3.08, -1.4, {}, boardG); mk(new THREE.BoxGeometry(2.52, 0.07, 0.06), fr, 0, 1.82, -1.4, {}, boardG);
  mk(new THREE.BoxGeometry(0.07, 1.33, 0.06), fr, -1.23, 2.45, -1.4, {}, boardG); mk(new THREE.BoxGeometry(0.07, 1.33, 0.06), fr, 1.23, 2.45, -1.4, {}, boardG);

  /* framed prototype photographs above the shelf */
  [[media.aquaFront, -2.5], [media.aquaRear, -1.95]].forEach(([m, x]) => {
    const mm = m as typeof media.aquaFront;
    const tx = new THREE.TextureLoader().load(mm.src); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = ANI;
    const g = new THREE.Group(); g.position.set(x as number, 2.72, -1.42); scene.add(g);
    mk(new THREE.BoxGeometry(0.46, 0.46, 0.04), matte('#2b1c12', 0.5), 0, 0, 0, {}, g);
    mk(new THREE.PlaneGeometry(0.36, 0.345), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }), 0, 0, 0.025, {}, g);
  });

  /* ───────── notebook: research ───────── */
  const nbPages = {
    cover: new Page((g) => P.drawCover(g, 'nb')), end: new Page((g) => P.drawEndpaper(g, 'nb')),
    paper: new Page((g) => P.drawPaperPage(g)), metrics: new Page((g) => P.drawMetricsPage(g, 0)),
    speed: new Page((g) => P.drawSpeedPage(g, 0)), honest: new Page((g) => P.drawHonestPage(g)),
    blank: new Page((g) => P.drawBlank(g, 'Field trials next.')),
  };
  const nb = new Book(0.49, 0.7, 0.035, [{ front: nbPages.cover, back: nbPages.end }, { front: nbPages.paper, back: nbPages.metrics }, { front: nbPages.speed, back: nbPages.honest }], nbPages.blank, '#3a2418');
  nb.group.position.set(1.2, 0.05, 0.46); nb.group.rotation.y = -0.2; scene.add(nb.group); tag(nb.group, 'research');
  let lastRev1 = -1, lastRev2 = -1;

  /* ───────── registry: documented record ───────── */
  const regCover = new Page((g) => P.drawCover(g, 'reg')), regEnd = new Page((g) => P.drawEndpaper(g, 'reg'));
  const docPages: { page: Page; doc: Doc }[] = [];
  const pageOf = (i: number): Page => {
    const s = plan.pages[i];
    if (!s) return new Page((g) => P.drawBlank(g));
    if (s.kind === 'design') return new Page((g) => P.drawDesignPage(g));
    if (s.kind === 'icip') return new Page((g) => P.drawIcipPage(g));
    const p = new Page((g) => P.drawDocPage(g, s.doc)); docPages.push({ page: p, doc: s.doc });
    if (s.doc.image && !/\.(pdf|mp4|webm|mov)(\?|$)/i.test(s.doc.image)) p.inspect = { src: s.doc.image, alt: s.doc.title };
    return p;
  };
  const regSheets = [{ front: regCover, back: regEnd }];
  for (let j = 1; j <= plan.sheets; j++) regSheets.push({ front: pageOf(2 * j - 2), back: pageOf(2 * j - 1) });
  const reg = new Book(0.42, 0.6, 0.05, regSheets, new Page((g) => P.drawBlank(g, 'More is added as it is earned.')), '#7a2e2a');
  reg.group.position.set(2.34, 0.062, 0.0); reg.group.rotation.y = 0.3; scene.add(reg.group); tag(reg.group, 'evidence');
  P.preload(data.docs);
  const offImg = P.onImages(() => { slides.redraw(); monKey = ''; docPages.forEach(({ page, doc }) => page.redraw((g) => P.drawDocPage(g, doc))); });

  /* ───────── wall: journey ───────── */
  const cork = ct(1024, 512, (g) => {
    g.fillStyle = '#9b7248'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? '60,35,15' : '230,190,130'},${Math.random() * 0.22})`; g.fillRect(Math.random() * 1024, Math.random() * 512, 2 + Math.random() * 5, 2 + Math.random() * 4); }
  });
  const wallG = new THREE.Group(); scene.add(wallG); tag(wallG, 'journey');
  mk(new THREE.PlaneGeometry(3.7, 1.55), new THREE.MeshStandardMaterial({ map: cork.t, roughness: 1, color: '#c9a07a' }), 2.75, 1.46, -1.43, { shadow: false }, wallG);
  const cf = matte('#2b1c12', 0.5);
  mk(new THREE.BoxGeometry(3.82, 0.07, 0.05), cf, 2.75, 2.26, -1.41, {}, wallG); mk(new THREE.BoxGeometry(3.82, 0.07, 0.05), cf, 2.75, 0.66, -1.41, {}, wallG);
  mk(new THREE.BoxGeometry(0.07, 1.67, 0.05), cf, 0.84, 1.46, -1.41, {}, wallG); mk(new THREE.BoxGeometry(0.07, 1.67, 0.05), cf, 4.66, 1.46, -1.41, {}, wallG);
  const pinMat = new THREE.MeshStandardMaterial({ color: '#b8452f', roughness: 0.3, metalness: 0.2 });
  const notes: { m: THREE.Mesh; pin: THREE.Mesh; x: number; y: number; r: number }[] = [];
  timeline.forEach((_, i) => {
    const nt = ct(768, 768, (g) => P.drawNote(g, i), true, Q.note);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: nt.t, roughness: 0.95 }));
    const [x, y, r] = noteXY[i]; m.position.set(x, y, -1.4); m.rotation.z = r; m.castShadow = true; m.receiveShadow = true; wallG.add(m);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), pinMat); pin.position.set(x, y + 0.2, -1.37); wallG.add(pin);
    notes.push({ m, pin, x, y, r });
  });
  const thread = new THREE.Line(new THREE.BufferGeometry().setFromPoints(noteXY.map(([x, y]) => new THREE.Vector3(x, y + 0.2, -1.38))), new THREE.LineBasicMaterial({ color: '#b8452f' })); wallG.add(thread);

  /* ───────── shelf: stack ───────── */
  const shelfG = new THREE.Group(); scene.add(shelfG); tag(shelfG, 'stack');
  mk(new THREE.BoxGeometry(2.0, 0.045, 0.46), matte('#3a2a1c', 0.6), -1.85, 1.5275, -1.2, {}, shelfG);
  mk(new THREE.BoxGeometry(0.05, 0.12, 0.3), matte('#2b1c12', 0.6), -2.7, 1.44, -1.28, {}, shelfG); mk(new THREE.BoxGeometry(0.05, 0.12, 0.3), matte('#2b1c12', 0.6), -0.9, 1.44, -1.28, {}, shelfG);
  const sbooks: { m: THREE.Mesh; x: number; bh: number }[] = [];
  stack.forEach((_, i) => {
    const bw = 0.2 + (i % 3) * 0.012, bh = 0.5 + (i % 2) * 0.05, bd = 0.34;
    const sp = ct(160, 640, (g) => P.drawSpine(g, i), true, Q.spine), cv = ct(640, 800, (g) => P.drawShelfCover(g, i), true, Q.cover);
    const plain = matte(P.spineCols[i], 0.75), page = matte('#d9ceb5', 0.9);
    const mats = [new THREE.MeshStandardMaterial({ map: cv.t, roughness: 0.7 }), plain, page, plain, new THREE.MeshStandardMaterial({ map: sp.t, roughness: 0.7 }), plain];
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats); m.castShadow = true; m.receiveShadow = true;
    const x = shelfX(i); m.position.set(x, 1.55 + bh / 2, -1.2); shelfG.add(m); sbooks.push({ m, x, bh });
  });


  /* ───────── photo frame: about ───────── */
  const frameG = new THREE.Group(); frameG.position.set(2.55, 0.004, -0.8); frameG.rotation.y = -0.12; scene.add(frameG); tag(frameG, 'about');
  const tilt = new THREE.Group(); tilt.rotation.x = -0.13; frameG.add(tilt);
  const ptx = identity.photo ? new THREE.TextureLoader().load(identity.photo) : null; if (ptx) { ptx.colorSpace = THREE.SRGBColorSpace; ptx.anisotropy = ANI; ptx.repeat.set(1, 0.93); ptx.offset.set(0, 0.04); }
  const fw = matte('#2b1c12', 0.45);
  mk(new RoundedBoxGeometry(0.5, 0.37, 0.026, 2, 0.006), fw, 0, 0.185, 0, {}, tilt);
  mk(new THREE.PlaneGeometry(0.46, 0.33), matte('#b3a78d', 0.95), 0, 0.185, 0.0135, { shadow: false }, tilt);
  const pw = 0.4, ph = 0.28;
  const emptyTex = ct(400, 280, (g) => {
    g.fillStyle = '#a89c82'; g.fillRect(0, 0, 400, 280);
    g.strokeStyle = 'rgba(90,60,30,.45)'; g.setLineDash([7, 6]); g.lineWidth = 2; g.strokeRect(14, 14, 372, 252);
    g.fillStyle = 'rgba(70,50,30,.6)'; g.textAlign = 'center'; g.font = `500 15px ${P.MONO}`; g.fillText('PORTRAIT · TO BE ADDED', 200, 146);
  }, true, 2).t;
  mk(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial(ptx ? { map: ptx, roughness: 0.5, emissiveMap: ptx, emissive: '#ffffff', emissiveIntensity: 0.28 } : { map: emptyTex, roughness: 0.9 }), 0, 0.185, 0.0145, { shadow: false }, tilt);
  mk(new THREE.BoxGeometry(0.03, 0.2, 0.012), fw, 0, 0.1, -0.1, { rx: 0.3 }, frameG);
  pl('#ffd2a0', 0.45, 1.2, 2.55, 0.6, -0.3);

  /* ───────── card box: rights, recognition and the rest ───────── */
  const boxG = new THREE.Group(); boxG.position.set(-2.72, 0, -0.62); scene.add(boxG); tag(boxG, 'cards');
  const boxM = matte('#4a3220', 0.55), boxW = 0.27, boxD = 0.22;
  mk(new THREE.BoxGeometry(boxW, 0.012, boxD), boxM, 0, 0.006, 0, {}, boxG);
  mk(new THREE.BoxGeometry(boxW, 0.14, 0.012), boxM, 0, 0.07, -boxD / 2, {}, boxG);
  mk(new THREE.BoxGeometry(0.012, 0.12, boxD), boxM, -boxW / 2, 0.06, 0, {}, boxG); mk(new THREE.BoxGeometry(0.012, 0.12, boxD), boxM, boxW / 2, 0.06, 0, {}, boxG);
  const lab = ct(512, 128, (g) => {
    g.fillStyle = '#4a3220'; g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#c9a15f'; g.fillRect(36, 28, 440, 72);
    g.fillStyle = '#2a1a10'; g.textAlign = 'center'; g.font = `500 28px ${P.MONO}`; g.fillText('RIGHTS · RECORD · EXTRAS', 256, 74);
  }, true, 2).t;
  const frontW = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.085, 0.012), [boxM, boxM, boxM, boxM, new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5 }), boxM]); frontW.position.set(0, 0.0485, boxD / 2); frontW.castShadow = true; frontW.receiveShadow = true; boxG.add(frontW);
  const dcards: { m: THREE.Mesh; y0: number; z0: number }[] = [];
  deck.forEach((d, i) => {
    const fc = ct(P.CW, P.CH, (g) => P.drawDeckCard(g, d.face, i), true, Q.card), ft = fc.t;
    if (d.face.kind === 'image') { const im = new Image(); im.onload = () => { P.drawDeckCard(fc.g, d.face, i, im); fc.t.needsUpdate = true; }; im.src = d.face.src; }
    const geo = new THREE.PlaneGeometry(0.2, 0.28); geo.translate(0, 0.14, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ft, roughness: 1, color: '#8f8778', side: THREE.DoubleSide }));
    const y0 = 0.02 + i * 0.022, z0 = 0.075 - i * 0.014;
    m.position.set(0, y0, z0); m.rotation.x = -0.12; m.castShadow = true; m.receiveShadow = true; boxG.add(m); dcards.push({ m, y0, z0 });
  });

  /* ───────── laptop: code ───────── */
  let activity = data.activity, actFailed = data.failed;
  const lapC = ct(P.LW, P.LH, () => {}, true, Q.lap); let lapHits: P.Hit[] = [];
  const drawLap = () => { lapHits = P.drawLaptop(lapC.g, activity, actFailed); lapC.t.needsUpdate = true; };
  drawLap();
  const lapG = new THREE.Group(); lapG.position.set(-1.35, 0, 0.5); lapG.rotation.y = 0.25; scene.add(lapG); tag(lapG, 'code');
  mk(new RoundedBoxGeometry(0.62, 0.016, 0.42, 2, 0.006), matte('#2a2623', 0.4), 0, 0.008, 0, {}, lapG);
  mk(new THREE.BoxGeometry(0.5, 0.002, 0.16), matte('#15110f', 0.6), 0, 0.017, 0.02, { shadow: false }, lapG);
  mk(new THREE.BoxGeometry(0.2, 0.002, 0.1), matte('#35302c', 0.4), 0, 0.017, 0.15, { shadow: false }, lapG);
  const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.21); lapG.add(lid);
  mk(new RoundedBoxGeometry(0.62, 0.42, 0.012, 2, 0.005), matte('#2a2623', 0.4), 0, 0.21, 0, {}, lid);
  const lapMat = new THREE.MeshBasicMaterial({ map: lapC.t, toneMapped: false, color: '#000000' });
  const lapScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38), lapMat); lapScreen.position.set(0, 0.21, 0.0065); lid.add(lapScreen);

  /* ───────── phone: contact ───────── */
  let copied = 0, timeStr = '';
  const phC = ct(P.PHW, P.PHH, () => {}, true, Q.phone); let phHits: P.Hit[] = []; let phKey = '';
  const drawPh = () => { phHits = P.drawPhone(phC.g, copied > 0, data.socials, timeStr); phC.t.needsUpdate = true; };
  drawPh();
  const phone = new THREE.Group(); scene.add(phone); tag(phone, 'contact');
  mk(new RoundedBoxGeometry(0.17, 0.35, 0.012, 3, 0.02), darkM, 0, 0, 0, {}, phone);
  const phScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.158, 0.3422), new THREE.MeshBasicMaterial({ map: phC.t, toneMapped: false })); phScreen.position.z = 0.0065; phone.add(phScreen);

  /* ───────── dust ───────── */
  const dN = 320, dP = new Float32Array(dN * 3), dS = new Float32Array(dN * 3);
  for (let i = 0; i < dN; i++) { dP[i * 3] = (Math.random() - 0.5) * 7; dP[i * 3 + 1] = Math.random() * 2.6; dP[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.2; dS[i * 3] = Math.random() * 6; dS[i * 3 + 1] = Math.random() * 6; dS[i * 3 + 2] = Math.random() * 6; }
  const dG = new THREE.BufferGeometry(); dG.setAttribute('position', new THREE.BufferAttribute(dP, 3));
  const sprite = ct(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false).t;
  const dust = new THREE.Points(dG, new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.016, map: sprite, transparent: true, opacity: 0.4, depthWrite: false })); dust.frustumCulled = false; scene.add(dust);

  /* ───────── post ───────── */
  const msaa = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: coarse || basePR >= 1.9 ? 2 : 4 });
  const composer = new EffectComposer(renderer, msaa); composer.setPixelRatio(basePR); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.6, 0.95); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ───────── picking ───────── */
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  type Surf = { mesh: THREE.Mesh; w: number; h: number; hits: () => P.Hit[]; on: () => boolean; stop: string };
  const lastCh = { mon: 0, monOn: 0, lap: 0, phone: 0, reg: 0 };
  const surfaces: Surf[] = [
    { mesh: screen, w: P.SW, h: P.SH, hits: () => slides.hits[Math.round(lastCh.mon)] || [], on: () => lastCh.monOn > 0.8 && Math.abs(lastCh.mon - Math.round(lastCh.mon)) < 0.18, stop: 'work' },
    { mesh: lapScreen, w: P.LW, h: P.LH, hits: () => lapHits, on: () => lastCh.lap > 0.85, stop: 'code' },
    { mesh: phScreen, w: P.PHW, h: P.PHH, hits: () => phHits, on: () => lastCh.phone > 0.85, stop: 'contact' },
  ];
  surfaces.forEach((s) => { s.mesh.userData.surf = s; });
  nb.right.userData.page = () => nb.curR; nb.left.userData.page = () => nb.curL; reg.right.userData.page = () => reg.curR; reg.left.userData.page = () => reg.curL;
  const roots = () => [...pick, screen, lapScreen, phScreen];
  type Pick = { hit?: P.Hit; stop?: string; inspect?: { src: string; alt: string } };
  const doPick = (cx: number, cy: number): Pick => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(roots(), true).find((h) => (h.object as THREE.Mesh).visible !== false);
    if (!hit) return {};
    const o = hit.object as THREE.Mesh;
    const sf = o.userData.surf as Surf | undefined;
    if (sf) {
      if (sf.on() && hit.uv) {
        const px = hit.uv.x * sf.w, py = (1 - hit.uv.y) * sf.h;
        const h = sf.hits().find((q) => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h);
        if (h) return { hit: h };
      }
      return { stop: sf.stop };
    }
    const pg = o.userData.page as (() => Page | undefined) | undefined;
    if (pg) { const p = pg(); if (p?.inspect) return { inspect: p.inspect, stop: 'evidence' }; }
    let n: THREE.Object3D | null = o;
    while (n) { if (n.userData.stop) return { stop: n.userData.stop as string }; n = n.parent; }
    return {};
  };
  let curStop = 'home';
  const labelOf = (p: Pick) => (p.hit ? (p.hit.copy ? 'Copy' : p.hit.href?.startsWith('/api') ? 'Download' : 'Open') : p.inspect ? 'Inspect' : p.stop && p.stop !== curStop ? 'Go here' : null);
  let lastMove = 0;
  const move = (cx: number, cy: number) => {
    const now = performance.now(); if (now - lastMove < 40) return; lastMove = now;
    cb.onHover(labelOf(doPick(cx, cy)));
  };
  const click = (cx: number, cy: number) => {
    const p = doPick(cx, cy);
    if (p.hit) {
      const h = p.hit;
      if (h.copy) { navigator.clipboard?.writeText(h.copy).catch(() => {}); copied = 1.8; }
      else if (h.href) { if (h.href.startsWith('mailto:') || h.href.startsWith('/')) window.location.href = h.href; else window.open(h.href, '_blank', 'noopener,noreferrer'); }
    } else if (p.inspect) cb.onInspect(p.inspect.src, p.inspect.alt);
    else if (p.stop && p.stop !== curStop) cb.onNav(p.stop);
  };

  /* ───────── per-frame ───────── */
  let monKey = '', boardKey = '', shadowKey = '';
  const tmp = new THREE.Vector3(), tgt = new THREE.Vector3();
  const recent: number[] = []; let lastQ = 0;
  const setPR = (v: number) => { renderer.setPixelRatio(v); composer.setPixelRatio(v); resize(host.clientWidth || W, host.clientHeight || H); };
  const resize = (w: number, h: number) => { renderer.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); const pr = renderer.getPixelRatio(); bloom.setSize(Math.round(w * pr * 0.5), Math.round(h * pr * 0.5)); host.dataset.pr = pr.toFixed(2); };

  const update: RoomApi['update'] = (x, ptr, t, dt) => {
    frames++;
    /* adaptive quality: judged only after start-up, on the median frame time, and never below native sharpness */
    if (frames > 200 && !pinned && !reduced) {
      recent.push(dt); if (recent.length > 90) recent.shift();
      if (recent.length === 90 && frames - lastQ > 150) {
        const med = [...recent].sort((a, b) => a - b)[45];
        if (med > 0.045) {
          lastQ = frames; recent.length = 0;
          if (bloom.enabled) { bloom.enabled = false; lowered = true; }
          else if (renderer.getPixelRatio() > floorPR + 0.01) setPR(Math.max(floorPR, renderer.getPixelRatio() * 0.88));
        }
      }
    }
    if (frames < 90 || pending > 0) renderer.shadowMap.needsUpdate = true;
    const ev = evalPlan(plan, x), ch = ev.ch;
    curStop = ev.e > 0.5 ? ev.to.stop : ev.from.stop;
    const sk = Object.values(ch).map((v) => Math.round(v * 60)).join(','); if (sk !== shadowKey) { shadowKey = sk; renderer.shadowMap.needsUpdate = true; }
    lastCh.mon = ch.mon; lastCh.monOn = ch.monOn; lastCh.lap = ch.lap; lastCh.phone = ch.phone; lastCh.reg = ch.reg;

    /* camera */
    const a = cam.aspect, k = a < 1.6 ? 1 + (1.6 - a) * 0.72 : 1;
    tgt.set(ev.tgt[0], ev.tgt[1], ev.tgt[2]);
    if (a < 1.2 && ev.k <= 1) tgt.x += (-1.55 * cl(a / 1.2) + 1.55) * (ev.k === 0 ? 1 : 1 - ev.e);
    tmp.set(ev.pos[0], ev.pos[1] + ev.arc * 0.3, ev.pos[2] + ev.arc);
    cam.position.set(tgt.x + (tmp.x - tgt.x) * k, tgt.y + (tmp.y - tgt.y) * k, tgt.z + (tmp.z - tgt.z) * k);
    cam.fov = a < 1.6 ? 40 + (1.6 - a) * 16 : 40; cam.updateProjectionMatrix();
    const sway = reduced ? 0 : 1;
    cam.position.x += ptr.x * 0.12 * sway; cam.position.y += -ptr.y * 0.06 * sway;
    cam.lookAt(tgt.x + ptr.x * 0.04 * sway, tgt.y - ptr.y * 0.025 * sway, tgt.z);
    if (a >= 1.3) { const sh = (ev.to.stop === "research" || ev.to.stop === "evidence" ? 0.28 : 0.2) * (ev.k === 0 ? 0 : ev.k === 1 ? ev.e : 1); cam.translateX(-sh * cam.position.distanceTo(tgt) * Math.tan((cam.fov * Math.PI) / 360) * a); }
    if (a < 1.2) cam.translateY(-0.1 * cam.position.distanceTo(tgt) * (1.2 - a));

    /* lamp warms up at the start, then breathes */
    const warm = sm(cl(t / 2.4)), fl = reduced ? 1 : 1 + Math.sin(t * 7.3) * 0.015 + Math.sin(t * 2.1) * 0.02;
    spot.intensity = 46 * fl * (0.1 + 0.9 * warm); bulb.intensity = 4 * fl * warm; pend.intensity = 14 * warm;
    (bulbMesh.material as THREE.MeshBasicMaterial).color.setScalar(0.3 + 0.7 * warm);

    /* monitor */
    const mk2 = `${Math.round(ch.mon * 40)}|${Math.round(ch.monOn * 40)}`;
    if (mk2 !== monKey) { monKey = mk2; slides.compose(mon.g, ch.mon, ch.monOn); mon.t.needsUpdate = true; }
    screenLight.intensity = 2.0 * ch.monOn;

    /* board */
    const bk = Math.round(ch.board * 24);
    if (String(bk) !== boardKey) { boardKey = String(bk); P.drawBoard(board.g, ch.board); board.t.needsUpdate = true; }

    /* notebook */
    nb.set(ch.nb);
    const r1 = Math.round(cl((ch.nb - 1.5) / 0.5) * 40), r2 = Math.round(cl((ch.nb - 1.6) / 0.6) * 40);
    if (r1 !== lastRev1) { lastRev1 = r1; nbPages.metrics.redraw((g) => P.drawMetricsPage(g, r1 / 40)); }
    if (r2 !== lastRev2) { lastRev2 = r2; nbPages.speed.redraw((g) => P.drawSpeedPage(g, r2 / 40)); }
    reg.set(ch.reg);

    /* wall notes lift as the camera reads them */
    notes.forEach((n, i) => {
      const w = sm(cl(1 - Math.abs(ch.wall - i)));
      n.m.position.z = -1.4 + w * 0.07; n.m.scale.setScalar(1 + w * 0.1); n.m.rotation.z = n.r * (1 - w * 0.8);
    });
    /* shelf books slide out and turn their cover to the room */
    sbooks.forEach((b, i) => {
      const w = sm(cl(1 - Math.abs(ch.shelf - i) * 1.1)), rot = sm(cl((w - 0.35) / 0.65));
      b.m.position.z = -1.2 + w * 0.5; b.m.position.y = 1.55 + b.bh / 2 + w * 0.03; b.m.rotation.y = -Math.PI / 2 * rot;
      b.m.position.x = b.x + (rot * 0.0);
    });
    /* card box: the active card lifts out of the file and turns to the room */
    dcards.forEach((c, i) => {
      const w = sm(cl(1 - Math.abs(ch.deck - i) * 0.9));
      c.m.position.y = c.y0 + (0.2 - c.y0) * w; c.m.position.z = c.z0 + (0.22 - c.z0) * w;
      c.m.rotation.x = -0.12 - 0.38 * w; c.m.scale.setScalar(1 + 0.75 * w);
    });
    /* laptop lid */
    lid.rotation.x = 1.57 - sm(cl(ch.lap)) * 1.79;
    lapMat.color.setScalar(cl((ch.lap - 0.35) / 0.5));
    /* phone is picked up */
    const pe = sm(cl(ch.phone));
    phone.position.set(-0.3, 0.007 + pe * (0.5 + (reduced ? 0 : Math.sin(t * 1.3) * 0.006)), 1.0 + pe * 0.5);
    phone.rotation.set(-Math.PI / 2 * (1 - pe) - 0.1 * pe, (1 - pe) * 0.35, 0);
    if (copied > 0) { copied -= dt; if (copied <= 0) phKey = 'x'; }
    const pk = `${copied > 0 ? 1 : 0}|${timeStr}`;
    if (pk !== phKey) { phKey = pk; drawPh(); }

    if (!reduced) {
      for (let q = 0; q < steamN; q++) { const aa = (steamS[q] + t * 0.07) % 1; steamP[q * 3] = -0.75 + Math.sin(aa * 9 + q) * 0.03 * aa; steamP[q * 3 + 1] = 0.17 + aa * 0.5; steamP[q * 3 + 2] = 0.85 + Math.cos(aa * 7 + q) * 0.03 * aa; }
      steamG.attributes.position.needsUpdate = true;
      for (let q = 0; q < dN; q++) {
        dP[q * 3] += Math.sin(t * 0.2 + dS[q * 3]) * 0.0006; dP[q * 3 + 1] += Math.sin(t * 0.17 + dS[q * 3 + 1]) * 0.0005 + 0.00008; dP[q * 3 + 2] += Math.cos(t * 0.15 + dS[q * 3 + 2]) * 0.0005;
        if (dP[q * 3 + 1] > 2.7) dP[q * 3 + 1] = 0;
      }
      dG.attributes.position.needsUpdate = true;
    }
  };

  const dispose = () => {
    disposed = true; offImg();
    scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((q) => { const mm = q as THREE.MeshStandardMaterial; mm.map?.dispose?.(); q.dispose(); }); });
    pm.dispose(); composer.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
  /* the time on the phone */
  const tick = () => { timeStr = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()); };
  tick(); const ti = window.setInterval(tick, 20000);
  const dispose2 = () => { clearInterval(ti); dispose(); };
  resize(W, H);
  return { update, render: () => composer.render(), resize, dispose: dispose2, move, click, setActivity: (a, f) => { activity = a; actFailed = f; drawLap(); }, loaded: () => pending === 0 };
}
