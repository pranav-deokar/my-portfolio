import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { drawMonitor, drawNotebook, drawRegistry, drawNote, drawCard, preload } from './screens';
import { timeline, stack } from '../data/content';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => x * x * (3 - 2 * x);

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return { c, g, t };
}

function woodTexture() {
  return canvasTex(1024, 512, (g) => {
    g.fillStyle = '#4a3220'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 520; i++) {
      const y = Math.random() * 512, l = 200 + Math.random() * 800, x = Math.random() * 1024;
      g.strokeStyle = `rgba(${20 + Math.random() * 40},${12 + Math.random() * 20},6,${0.08 + Math.random() * 0.16})`;
      g.lineWidth = 0.6 + Math.random() * 2;
      g.beginPath(); g.moveTo(x, y);
      g.bezierCurveTo(x + l * 0.3, y + (Math.random() - 0.5) * 8, x + l * 0.6, y + (Math.random() - 0.5) * 8, x + l, y + (Math.random() - 0.5) * 5);
      g.stroke();
    }
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,220,170,${Math.random() * 0.035})`; g.fillRect(Math.random() * 1024, Math.random() * 512, 90 + Math.random() * 300, 1 + Math.random() * 2); }
  }).t;
}

export type World = { update: (s: number, ptr: { x: number; y: number }, t: number) => void; resize: (w: number, h: number) => void; dispose: () => void; render: () => void };

export function createWorld(host: HTMLElement, W: number, H: number): World {
  preload();
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'world-gl'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;
  let disposed = false;
  scene.background = new THREE.Color('#0a0807');
  scene.fog = new THREE.FogExp2('#0a0807', 0.085);
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 40);

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight('#3a2a1c', '#0a0706', 0.55));
  const lampPos = new THREE.Vector3(-1.85, 1.02, -0.5);
  const spot = new THREE.SpotLight('#ffb468', 70, 9, 0.62, 0.85, 1.4);
  spot.position.copy(lampPos); spot.target.position.set(-0.3, 0, 0.1);
  spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; spot.shadow.radius = 5;
  scene.add(spot, spot.target);
  const bulb = new THREE.PointLight('#ff9d4d', 4, 4, 1.8); bulb.position.copy(lampPos).add(new THREE.Vector3(0.1, -0.05, 0)); scene.add(bulb);
  const screenLight = new THREE.PointLight('#ffd9a8', 2.2, 3.5, 1.6); screenLight.position.set(0, 0.95, -0.15); scene.add(screenLight);
  const rim = new THREE.DirectionalLight('#c98a4a', 0.5); rim.position.set(3, 3, -3); scene.add(rim);

  /* ---------- room ---------- */
  const wallMat = new THREE.MeshStandardMaterial({ color: '#2a2019', roughness: 1 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), wallMat); wall.position.set(0, 2.2, -1.45); wall.receiveShadow = true; scene.add(wall);
  const woodT = woodTexture(); woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; woodT.repeat.set(1.4, 1);
  const wood = new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.5, metalness: 0.02, color: '#c9a37a' });
  const desk = new THREE.Mesh(new RoundedBoxGeometry(6.6, 0.14, 2.7, 3, 0.03), wood); desk.position.set(0, -0.07, 0); desk.receiveShadow = true; desk.castShadow = true; scene.add(desk);
  const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, o: { ry?: number; rx?: number; rz?: number; shadow?: boolean } = {}) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); m.castShadow = o.shadow !== false; m.receiveShadow = true; scene.add(m); return m;
  };
  const dark = new THREE.MeshStandardMaterial({ color: '#191614', roughness: 0.45, metalness: 0.6 });
  const matte = (c: string, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });

  /* monitor */
  const mon = canvasTex(1920, 1080, (g) => drawMonitor(g, 1920, 1080, 0));
  const screenMat = new THREE.MeshBasicMaterial({ map: mon.t, toneMapped: false });
  mk(new RoundedBoxGeometry(2.0, 1.18, 0.07, 3, 0.025), dark, 0, 0.98, -0.56);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.069), screenMat); screen.position.set(0, 0.985, -0.52); scene.add(screen);
  mk(new THREE.CylinderGeometry(0.05, 0.07, 0.42, 20), dark, 0, 0.2, -0.6);
  mk(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 40), dark, 0, 0.012, -0.55);

  /* keyboard + mouse */
  mk(new RoundedBoxGeometry(0.95, 0.03, 0.32, 2, 0.01), matte('#26221f', 0.5), 0, 0.015, 0.22, { rx: 0.02 });
  const keyGeo = new RoundedBoxGeometry(0.052, 0.018, 0.052, 1, 0.006);
  const keys = new THREE.InstancedMesh(keyGeo, matte('#3a342f', 0.5), 15 * 5);
  const mtx = new THREE.Matrix4(); let ki = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { mtx.setPosition(-0.42 + c * 0.06, 0.04, 0.12 + r * 0.056); keys.setMatrixAt(ki++, mtx); }
  keys.castShadow = true; keys.receiveShadow = true; scene.add(keys);
  mk(new RoundedBoxGeometry(0.09, 0.035, 0.14, 3, 0.03), matte('#2a2522', 0.45), 0.72, 0.02, 0.26);

  /* lamp: real model, placed once loaded */
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const place = (url: string, h: number, x: number, y: number, z: number, ry: number, done?: (g: THREE.Group) => void) => {
    loader.load(url, (gl) => {
      if (disposed) return;
      const g = new THREE.Group(), o = gl.scene; g.add(o);
      const b = new THREE.Box3().setFromObject(o); const k = h / (b.max.y - b.min.y); o.scale.multiplyScalar(k);
      b.setFromObject(o); o.position.y -= b.min.y; o.position.x -= (b.min.x + b.max.x) / 2; o.position.z -= (b.min.z + b.max.z) / 2;
      g.position.set(x, y, z); g.rotation.y = ry;
      g.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      scene.add(g); done?.(g);
    }, undefined, () => { /* a missing model leaves the room without that prop */ });
  };
  place('/models/AnisotropyBarnLamp.glb', 1.15, -1.9, 0, -0.55, 0.5);
  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 20), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); bulbMesh.position.set(-1.72, 1.0, -0.42); scene.add(bulbMesh);
  spot.position.set(-1.72, 1.0, -0.42);
  let watch: THREE.Group | null = null;
  place('/models/ChronographWatch.glb', 0.34, -0.45, 0.0, 1.0, 0.0, (g) => { watch = g; g.position.y = 0.0; });
  place('/models/BoomBox.glb', 0.3, -1.45, 1.57, -1.25, 0.35);

  /* mug + steam */
  mk(new THREE.CylinderGeometry(0.1, 0.085, 0.16, 32), matte('#e7ddc9', 0.4), -0.95, 0.08, 0.6);
  mk(new THREE.TorusGeometry(0.055, 0.012, 10, 20, Math.PI), matte('#e7ddc9', 0.4), -0.85, 0.09, 0.6, { rz: -Math.PI / 2 });
  mk(new THREE.CylinderGeometry(0.088, 0.088, 0.005, 28), matte('#2a160c', 0.2), -0.95, 0.156, 0.6, { shadow: false });
  const steamN = 38, steamP = new Float32Array(steamN * 3), steamS = new Float32Array(steamN);
  for (let i = 0; i < steamN; i++) steamS[i] = Math.random();
  const steamG = new THREE.BufferGeometry(); steamG.setAttribute('position', new THREE.BufferAttribute(steamP, 3));
  const steam = new THREE.Points(steamG, new THREE.PointsMaterial({ color: '#fff2dc', size: 0.07, map: undefined, transparent: true, opacity: 0.1, depthWrite: false, sizeAttenuation: true })); steam.frustumCulled = false; scene.add(steam);

  /* notebook with research */
  const nb = canvasTex(1100, 760, (g) => drawNotebook(g, 1100, 760, 0));
  const nbMat = new THREE.MeshStandardMaterial({ map: nb.t, roughness: 0.9 });
  mk(new RoundedBoxGeometry(1.18, 0.035, 0.84, 2, 0.01), matte('#3a2418', 0.55), 1.35, 0.018, 0.4, { ry: -0.28 });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.75), nbMat); page.rotation.set(-Math.PI / 2, 0, 0.28); page.position.set(1.35, 0.039, 0.4); page.receiveShadow = true; scene.add(page);
  mk(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 10), matte('#c9a35b', 0.3), 1.0, 0.045, 0.78, { rz: Math.PI / 2, ry: 0.5 });

  /* registry book */
  const reg = canvasTex(640, 860, (g) => drawRegistry(g, 640, 860));
  mk(new RoundedBoxGeometry(0.62, 0.05, 0.82, 2, 0.01), matte('#5a211e', 0.6), 2.25, 0.025, -0.1, { ry: 0.38 });
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), new THREE.MeshStandardMaterial({ map: reg.t, roughness: 0.55 })); cover.rotation.set(-Math.PI / 2, 0, -0.38); cover.position.set(2.25, 0.052, -0.1); cover.receiveShadow = true; scene.add(cover);

  /* books left + plant right */
  [['#6b3b2a', 0.5, 0.07], ['#3d4a3a', 0.46, 0.06], ['#8a6a3a', 0.52, 0.08], ['#2e2a28', 0.44, 0.05]].forEach(([c, w, h], i) => {
    mk(new RoundedBoxGeometry(w as number, h as number, 0.34, 1, 0.01), matte(c as string, 0.7), -2.55 + (i % 2) * 0.03, 0.04 + i * 0.07 + (i > 0 ? 0 : 0), 0.15, { ry: (i - 1.5) * 0.06 });
  });
  place('/models/DiffuseTransmissionPlant.glb', 0.95, 2.95, 0, -0.85, 0.8);

  /* wall notes: the timeline */
  const notePos: [number, number, number][] = [[1.15, 1.6, 0.05], [1.72, 1.7, -0.06], [2.3, 1.58, 0.04], [1.42, 1.04, -0.05], [2.02, 1.08, 0.06]];
  const pinMat = new THREE.MeshStandardMaterial({ color: '#b8452f', roughness: 0.3, metalness: 0.2 });
  timeline.forEach((_, i) => {
    const nt = canvasTex(512, 512, (g) => drawNote(g, 512, 512, i));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshStandardMaterial({ map: nt.t, roughness: 0.95 }));
    m.position.set(notePos[i][0], notePos[i][1], -1.43); m.rotation.z = notePos[i][2]; m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), pinMat); pin.position.set(notePos[i][0], notePos[i][1] + 0.19, -1.4); scene.add(pin);
  });
  /* framed print + shelf on the left wall */
  mk(new THREE.BoxGeometry(1.5, 0.035, 0.28), matte('#3a2a1c', 0.6), -1.9, 1.55, -1.3);
  const spineCols = ['#6b3b2a', '#3d4a3a', '#8a6a3a', '#5a2c3a', '#3a4452', '#6a5a46'];
  let sx = -2.55;
  stack.forEach((grp, i) => {
    const bw = 0.13 + (i % 3) * 0.015, bh = 0.34 + (i % 2) * 0.05;
    const sp = canvasTex(128, 512, (g) => {
      g.fillStyle = spineCols[i]; g.fillRect(0, 0, 128, 512);
      g.fillStyle = 'rgba(236,200,140,.7)'; g.fillRect(0, 40, 128, 3); g.fillRect(0, 470, 128, 3);
      g.save(); g.translate(64, 256); g.rotate(-Math.PI / 2); g.fillStyle = '#f0e2c4'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '500 44px "Fraunces Variable", Georgia, serif'; g.fillText(grp.group.replace('Infrastructure & edge', 'Edge & infra').replace('LLM & agentic AI', 'LLM & agents'), 0, 0); g.restore();
    });
    const plain = new THREE.MeshStandardMaterial({ color: spineCols[i], roughness: 0.75 });
    const faces = [plain, plain, plain, plain, new THREE.MeshStandardMaterial({ map: sp.t, roughness: 0.7 }), plain];
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.2), faces); m.position.set(sx + bw / 2, 1.57 + bh / 2 + 0.002, -1.3); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    sx += bw + 0.012;
  });

  /* contact: phone + card */
  const card = canvasTex(1024, 640, (g) => drawCard(g, 1024, 640));
  const cardM = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshStandardMaterial({ map: card.t, roughness: 0.5 }));
  cardM.rotation.set(-Math.PI / 2, 0, 0.18); cardM.position.set(0.28, 0.012, 0.8); cardM.receiveShadow = true; scene.add(cardM);
  mk(new RoundedBoxGeometry(0.19, 0.012, 0.38, 3, 0.02), dark, -0.38, 0.008, 0.78, { ry: 0.3 });

  /* dust in the lamp light */
  const dN = 320, dP = new Float32Array(dN * 3), dS = new Float32Array(dN * 3);
  for (let i = 0; i < dN; i++) { dP[i * 3] = (Math.random() - 0.5) * 6; dP[i * 3 + 1] = Math.random() * 2.2; dP[i * 3 + 2] = (Math.random() - 0.5) * 3 - 0.2; dS[i * 3] = Math.random() * 6; dS[i * 3 + 1] = Math.random() * 6; dS[i * 3 + 2] = Math.random() * 6; }
  const dG = new THREE.BufferGeometry(); dG.setAttribute('position', new THREE.BufferAttribute(dP, 3));
  const sprite = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false).t;
  const dust = new THREE.Points(dG, new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.016, map: sprite, transparent: true, opacity: 0.4, depthWrite: false })); dust.frustumCulled = false; scene.add(dust);

  /* ---------- post ---------- */
  const composer = new EffectComposer(renderer);
  composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.7, 0.86); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- camera rail ---------- */
  const K = [
    [[0.15, 1.15, 4.3], [0, 0.5, -0.3]],
    [[0, 0.98, 1.85], [0, 0.96, -0.5]],
    [[0.2, 1.0, 1.4], [0.05, 0.95, -0.5]],
    [[1.1, 1.3, 1.45], [1.3, 0.0, 0.32]],
    [[2.05, 0.95, 1.15], [2.25, 0.03, -0.08]],
    [[1.75, 1.35, 0.35], [1.72, 1.34, -1.4]],
    [[-1.7, 1.75, 0.55], [-1.68, 1.72, -1.3]],
    [[-0.45, 0.42, 1.95], [-0.45, 0.16, 1.0]],
    [[0.05, 0.95, 2.1], [0.2, 0.0, 0.7]],
  ].map(([p, t]) => ({ p: new THREE.Vector3(...(p as [number, number, number])), t: new THREE.Vector3(...(t as [number, number, number])) }));
  const posCurve = new THREE.CatmullRomCurve3(K.map((k) => k.p), false, 'centripetal');
  const tgtCurve = new THREE.CatmullRomCurve3(K.map((k) => k.t), false, 'centripetal');
  const lookAt = new THREE.Vector3();
  let lastProj = -1, lastNb = -1;
  const wRef = { get: () => watch };

  const update: World['update'] = (s, ptr, t) => {
    /* s is 0..1 over the whole pinned run. Seven keyframes with a hold on each */
    const seg = s * (K.length - 1), i = Math.min(K.length - 2, Math.floor(seg)), f = seg - i;
    const hold = sm(cl((f - 0.22) / 0.56));
    const u = (i + hold) / (K.length - 1);
    posCurve.getPoint(u, cam.position); tgtCurve.getPoint(u, lookAt);
    cam.position.x += ptr.x * 0.14; cam.position.y += -ptr.y * 0.07;
    cam.lookAt(lookAt.x + ptr.x * 0.05, lookAt.y - ptr.y * 0.03, lookAt.z);
    cam.fov = (cam.aspect < 1.2 ? 40 + (1.2 - cam.aspect) * 42 : 40) - 3 * Math.sin(s * Math.PI); cam.updateProjectionMatrix();

    /* monitor shows each project while the camera sits at the screen */
    const proj = cl((seg - 0.85) / 1.3) * 3;
    const pq = Math.round(proj * 40) / 40;
    if (pq !== lastProj) { lastProj = pq; drawMonitor(mon.g, 1920, 1080, pq); mon.t.needsUpdate = true; }
    const nr = Math.round(cl((seg - 2.5) / 0.8) * 30) / 30;
    if (nr !== lastNb) { lastNb = nr; drawNotebook(nb.g, 1100, 760, nr); nb.t.needsUpdate = true; }

    const wt = wRef.get(); if (wt) { wt.rotation.y = -0.6 + sm(cl((seg - 6.6) / 1.2)) * 2.4 + Math.sin(t * 0.5) * 0.08; }

    /* life: lamp flicker, steam, dust */
    const fl = 1 + Math.sin(t * 7.3) * 0.015 + Math.sin(t * 2.1) * 0.02;
    spot.intensity = 70 * fl; bulb.intensity = 4 * fl;
    for (let k = 0; k < steamN; k++) {
      const a = (steamS[k] + t * 0.07) % 1;
      steamP[k * 3] = -0.95 + Math.sin(a * 9 + k) * 0.03 * a; steamP[k * 3 + 1] = 0.17 + a * 0.5; steamP[k * 3 + 2] = 0.6 + Math.cos(a * 7 + k) * 0.03 * a;
    }
    steamG.attributes.position.needsUpdate = true;
    for (let k = 0; k < dN; k++) {
      dP[k * 3] += Math.sin(t * 0.2 + dS[k * 3]) * 0.0006; dP[k * 3 + 1] += Math.sin(t * 0.17 + dS[k * 3 + 1]) * 0.0005 + 0.00008; dP[k * 3 + 2] += Math.cos(t * 0.15 + dS[k * 3 + 2]) * 0.0005;
      if (dP[k * 3 + 1] > 2.3) dP[k * 3 + 1] = 0;
    }
    dG.attributes.position.needsUpdate = true;
    screenLight.intensity = 2.0 + Math.sin(t * 3) * 0.05;
  };
  const resize = (w: number, h: number) => { renderer.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); bloom.setSize(w, h); };
  const dispose = () => {
    scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => x.dispose()); });
    disposed = true; pm.dispose(); composer.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
  resize(W, H);
  return { update, resize, dispose, render: () => composer.render() };
}
