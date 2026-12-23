import * as THREE from 'three';
import gsap from 'gsap';
import { motion, tones, clamp, lerp, type Tone } from '../motion/store';
import { bgVert, bgFrag, planeVert, titleFrag, portraitFrag, dustVert, dustFrag, mediaFrag, postVert, postFrag } from './shaders';

const D = 1000; // camera distance: 1 world unit == 1 css px on the z=0 plane
const PORTRAIT_ASPECT = 615 / 1273;

type MediaOpts = { tint?: number; tilt?: number; bend?: number };
type MediaItem = {
  el: HTMLElement;
  mesh: THREE.Mesh;
  u: Record<string, THREE.IUniform>;
  hover: number;
  reveal: number;
  ready: boolean;
  tilt: number;
  rot: { x: number; y: number };
};

const loader = new THREE.TextureLoader();
function loadTex(url: string): Promise<THREE.Texture> {
  return new Promise((res, rej) =>
    loader.load(
      url,
      (t) => {
        t.colorSpace = THREE.NoColorSpace; // display-referred pipeline
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.generateMipmaps = true;
        t.anisotropy = 4;
        res(t);
      },
      undefined,
      rej,
    ),
  );
}

export class Stage {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 10, 4000);
  rt: THREE.WebGLRenderTarget;
  postScene = new THREE.Scene();
  postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postMat: THREE.ShaderMaterial;

  w = 1;
  h = 1;
  tier = 2;
  private dprCap = 1.75;
  private scale = 1;
  private frames = 0;
  private acc = 0;
  private fastChecks = 0;
  private time = 0;

  // flowmap (CPU simulated, uploaded as an 8-bit texture)
  private fw = 96;
  private fh = 54;
  private fvx = new Float32Array(96 * 54);
  private fvy = new Float32Array(96 * 54);
  private fdata = new Uint8Array(96 * 54 * 4);
  flowTex: THREE.DataTexture;

  shared = {
    uA: { value: new THREE.Color(...tones.gold.a) },
    uB: { value: new THREE.Color(...tones.gold.b) },
    uFlow: { value: null as unknown as THREE.Texture },
    uVelBend: { value: 0 },
  };

  bg!: THREE.Mesh;
  bgU!: Record<string, THREE.IUniform>;
  title?: THREE.Mesh;
  titleU?: Record<string, THREE.IUniform>;
  portrait?: THREE.Mesh;
  portraitU?: Record<string, THREE.IUniform>;
  dust?: THREE.Points;
  dustU?: Record<string, THREE.IUniform>;
  media = new Map<HTMLElement, MediaItem>();

  // lens state
  private lens = { x: 0.5, y: 0.45, r: 0.3 };
  intro = { title: 0, portrait: 0 };
  private lightPos = { x: 0.5, y: 0.7 };
  private lightK = { v: 1 };
  private titleAspect = 1;
  private disposed = false;

  constructor(holder: HTMLElement) {
    // the stage owns its canvas, so a remount never inherits a released WebGL context
    const canvas = document.createElement('canvas');
    canvas.className = 'pf-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    holder.appendChild(canvas);
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x05060a, 1);
    this.renderer.autoClear = true;

    const mobile = matchMedia('(max-width: 800px)').matches || motion.touch;
    const cores = navigator.hardwareConcurrency || 4;
    this.tier = mobile || cores <= 4 ? 1 : 2;
    this.applyTier();

    this.flowTex = new THREE.DataTexture(this.fdata, this.fw, this.fh, THREE.RGBAFormat);
    this.flowTex.magFilter = THREE.LinearFilter;
    this.flowTex.minFilter = THREE.LinearFilter;
    this.flowTex.needsUpdate = true;
    this.shared.uFlow.value = this.flowTex;

    this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, stencilBuffer: false });
    this.postMat = new THREE.ShaderMaterial({
      vertexShader: postVert,
      fragmentShader: postFrag,
      uniforms: { tScene: { value: this.rt.texture }, uTime: { value: 0 }, uVel: { value: 0 }, uGlow: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) } },
      depthTest: false,
      depthWrite: false,
    });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat);
    q.frustumCulled = false;
    this.postScene.add(q);

    this.buildBackground();
    this.resize();
  }

  /* ───────── quality ───────── */
  private applyTier() {
    const dpr = Math.min(window.devicePixelRatio || 1, this.tier === 2 ? 1.75 : 1.25);
    this.dprCap = dpr;
    this.scale = this.tier === 2 ? 1 : this.tier === 1 ? 0.82 : 0.62;
    if (this.postMat) this.postMat.uniforms.uGlow.value = this.tier === 2 ? 1 : 0;
    if (this.w > 1) this.resize();
  }
  private monitor(dt: number) {
    this.acc += dt;
    this.frames++;
    if (this.frames < 90) return;
    const avg = (this.acc / this.frames) * 1000;
    this.acc = 0;
    this.frames = 0;
    if (avg > 27 && this.tier > 0) {
      this.tier--;
      this.fastChecks = 0;
      this.applyTier();
    } else if (avg < 15.5 && this.tier < 2 && !(motion.touch)) {
      if (++this.fastChecks >= 4) {
        this.tier++;
        this.fastChecks = 0;
        this.applyTier();
      }
    } else this.fastChecks = 0;
  }

  /* ───────── scene construction ───────── */
  private buildBackground() {
    this.bgU = {
      uTime: { value: 0 },
      uVel: { value: 0 },
      uScroll: { value: 0 },
      uHero: { value: 1 },
      uAspect: { value: 1.6 },
      uLightK: { value: 1 },
      uLight: { value: new THREE.Vector2(0.5, 0.7) },
      uA: this.shared.uA,
      uB: this.shared.uB,
      uFlow: this.shared.uFlow,
    };
    this.bg = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ vertexShader: bgVert, fragmentShader: bgFrag, uniforms: this.bgU, depthTest: false, depthWrite: false }),
    );
    this.bg.frustumCulled = false;
    this.bg.renderOrder = 0;
    this.scene.add(this.bg);
  }

  private titleTexture(): THREE.CanvasTexture {
    const stacked = this.w / this.h < 0.95;
    const cv = document.createElement('canvas');
    const W = stacked ? 1600 : 3200;
    const H = stacked ? 1500 : 560;
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    const font = (px: number) => `300 ${px}px "Fraunces Variable", "Cormorant Garamond", Georgia, serif`;
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${stacked ? -10 : -22}px`;
    if (stacked) {
      ctx.font = font(560);
      ctx.fillText('PRANAV', W / 2, 600);
      ctx.fillText('DEOKAR', W / 2, 1230);
    } else {
      // two words flank the head: the gap is sized to the portrait so the subject tucks between them
      const ph = this.h * 0.98;
      const pw = ph * PORTRAIT_ASPECT;
      const gap = Math.min(0.34, Math.max(0.07, (pw * 0.6) / (this.w * 0.96))) * W;
      let px = 600;
      ctx.font = font(px);
      const wP = ctx.measureText('PRANAV').width;
      const wD = ctx.measureText('DEOKAR').width;
      px = Math.floor(px * Math.min(1, (W * 0.985 - gap) / (wP + wD)));
      ctx.font = font(px);
      ctx.textAlign = 'right';
      ctx.fillText('PRANAV', W / 2 - gap / 2, H * 0.78);
      ctx.textAlign = 'left';
      ctx.fillText('DEOKAR', W / 2 + gap / 2, H * 0.78);
    }
    this.titleAspect = W / H;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.NoColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    return t;
  }

  /** Loads hero assets and builds title, portrait and dust. Resolves when it is safe to run the intro. */
  async buildHero(): Promise<void> {
    try {
      await (document as Document & { fonts?: FontFaceSet }).fonts?.load('300 300px "Fraunces Variable"');
    } catch {}
    const [cut, depth] = await Promise.all([loadTex('/media/portrait-cutout.webp'), loadTex('/media/portrait-depth.webp')]);
    if (this.disposed) return;
    depth.generateMipmaps = false;
    depth.minFilter = THREE.LinearFilter;

    // title
    this.titleU = {
      uTex: { value: this.titleTexture() },
      uFlow: this.shared.uFlow,
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uVel: { value: 0 },
      uOut: { value: 0 },
      uPtr: { value: new THREE.Vector2(0.5, 0.5) },
      uA: this.shared.uA,
      uBend: { value: 0 },
      uSize: { value: new THREE.Vector2(1, 1) },
      uVelBend: this.shared.uVelBend,
    };
    this.title = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({ vertexShader: planeVert, fragmentShader: titleFrag, uniforms: this.titleU, transparent: true, depthTest: false, depthWrite: false }),
    );
    this.title.renderOrder = 1;
    this.scene.add(this.title);

    // portrait
    this.portraitU = {
      uTex: { value: cut },
      uDepth: { value: depth },
      uFlow: this.shared.uFlow,
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uOut: { value: 0 },
      uLens: { value: 0.35 },
      uAspect: { value: PORTRAIT_ASPECT },
      uVel: { value: 0 },
      uPtr: { value: new THREE.Vector2(0.5, 0.6) },
      uTexel: { value: new THREE.Vector2(1 / 615, 1 / 1273) },
      uA: this.shared.uA,
      uB: this.shared.uB,
      uBend: { value: 0 },
      uSize: { value: new THREE.Vector2(1, 1) },
      uVelBend: this.shared.uVelBend,
    };
    this.portrait = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({ vertexShader: planeVert, fragmentShader: portraitFrag, uniforms: this.portraitU, transparent: true, depthTest: false, depthWrite: false }),
    );
    this.portrait.renderOrder = 2;
    this.scene.add(this.portrait);

    this.buildDust();
    this.layoutHero();
  }

  private buildDust() {
    const n = this.tier === 2 ? 950 : this.tier === 1 ? 520 : 260;
    const seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      seed[i * 3] = Math.random();
      seed[i * 3 + 1] = Math.random();
      seed[i * 3 + 2] = Math.pow(Math.random(), 0.8);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    this.dustU = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelS: { value: 0 },
      uPx: { value: this.renderer.getPixelRatio() * this.scale },
      uAspectW: { value: this.w },
      uAspectH: { value: this.h },
      uPtr: { value: new THREE.Vector2(0.5, 0.5) },
      uFlow: this.shared.uFlow,
      uA: this.shared.uA,
    };
    this.dust = new THREE.Points(
      g,
      new THREE.ShaderMaterial({ vertexShader: dustVert, fragmentShader: dustFrag, uniforms: this.dustU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    this.dust.frustumCulled = false;
    this.dust.renderOrder = 3;
    this.scene.add(this.dust);
  }

  /* ───────── DOM-synced media planes ───────── */
  async addMedia(el: HTMLImageElement, opts: MediaOpts = {}): Promise<() => void> {
    if (this.media.has(el)) return () => {};
    let tex: THREE.Texture;
    try {
      tex = await loadTex(el.currentSrc || el.src);
    } catch {
      return () => {};
    }
    if (this.disposed || !el.isConnected) return () => {};
    const u: Record<string, THREE.IUniform> = {
      uTex: { value: tex },
      uFlow: this.shared.uFlow,
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uHover: { value: 0 },
      uVel: { value: 0 },
      uDim: { value: 0 },
      uTint: { value: opts.tint ?? 0.08 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(100, 100) },
      uA: this.shared.uA,
      uBend: { value: opts.bend ?? 14 },
      uSize: { value: new THREE.Vector2(1, 1) },
      uVelBend: this.shared.uVelBend,
    };
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 24, 24),
      new THREE.ShaderMaterial({ vertexShader: planeVert, fragmentShader: mediaFrag, uniforms: u, transparent: true, depthTest: false, depthWrite: false }),
    );
    mesh.renderOrder = 4;
    mesh.visible = false;
    this.scene.add(mesh);
    const item: MediaItem = { el, mesh, u, hover: 0, reveal: 0, ready: true, tilt: opts.tilt ?? 0, rot: { x: 0, y: 0 } };
    this.media.set(el, item);
    el.classList.add('gl-ready');
    return () => {
      this.media.delete(el);
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      tex.dispose();
      el.classList.remove('gl-ready');
    };
  }

  /* ───────── layout ───────── */
  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.w = w;
    this.h = h;
    this.renderer.setPixelRatio(this.dprCap);
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    const pr = this.renderer.getPixelRatio();
    this.rt.setSize(Math.max(2, Math.floor(w * pr * this.scale)), Math.max(2, Math.floor(h * pr * this.scale)));
    this.postMat.uniforms.uRes.value.set(w * pr * this.scale, h * pr * this.scale);
    this.camera.aspect = w / h;
    this.camera.fov = (2 * Math.atan(h / 2 / D) * 180) / Math.PI;
    this.camera.position.set(0, 0, D);
    this.camera.updateProjectionMatrix();
    this.bgU.uAspect.value = w / h;
    if (this.dustU) {
      this.dustU.uAspectW.value = w;
      this.dustU.uAspectH.value = h;
      this.dustU.uPx.value = pr * this.scale;
    }
    if (this.title) {
      const old = (this.titleU!.uTex.value as THREE.Texture);
      this.titleU!.uTex.value = this.titleTexture();
      old.dispose();
      this.layoutHero();
    }
  }

  private heroRect = { x: 0, y: 0, w: 1, h: 1 }; // portrait rect in css px, origin top-left
  private layoutHero() {
    if (!this.portrait || !this.title) return;
    const { w, h } = this;
    const stacked = w / h < 0.95;
    const ph = h * (stacked ? 0.78 : 0.98);
    const pw = ph * PORTRAIT_ASPECT;
    const cx = stacked ? w * 0.5 : w * 0.5;
    const bottomOverflow = h * 0.02;
    const top = h - ph + bottomOverflow;
    this.heroRect = { x: cx - pw / 2, y: top, w: pw, h: ph };
    this.portrait.userData.base = { cx, cy: top + ph / 2, pw, ph };
    // title sits behind the subject, at roughly shoulder height
    const tw = stacked ? w * 1.0 : w * 0.96;
    const th = tw / this.titleAspect;
    this.title.userData.base = { cx: w / 2, cy: stacked ? h * 0.36 : h * 0.2, tw, th };
  }

  /* ───────── tone ───────── */
  setTone(name: Tone, dur = 1.6) {
    const t = tones[name];
    gsap.to(this.shared.uA.value, { r: t.a[0], g: t.a[1], b: t.a[2], duration: dur, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(this.shared.uB.value, { r: t.b[0], g: t.b[1], b: t.b[2], duration: dur, ease: 'power2.inOut', overwrite: 'auto' });
    gsap.to(this.lightK, { v: t.light, duration: dur, ease: 'power2.inOut', overwrite: 'auto' });
  }

  /** Cinematic opening: the title lights up letter by letter, the portrait is scanned in from the top. */
  playIntro() {
    const tl = gsap.timeline();
    tl.to(this.intro, { title: 1, duration: 2.1, ease: 'power3.inOut' }, 0.15);
    tl.to(this.intro, { portrait: 1, duration: 2.4, ease: 'power2.inOut' }, 0.55);
    return tl;
  }
  skipIntro() {
    this.intro.title = 1;
    this.intro.portrait = 1;
  }

  /* ───────── flowmap ───────── */
  private stepFlow() {
    const { fw, fh, fvx, fvy, fdata } = this;
    const decay = 0.945;
    // inject pointer velocity
    const cx = motion.px * fw;
    const cy = (1 - motion.py) * fh;
    const sp = Math.min(1, Math.hypot(motion.pvx, motion.pvy) * 55);
    const R = 7;
    if (sp > 0.003) {
      const x0 = Math.max(0, Math.floor(cx - R * 2)), x1 = Math.min(fw - 1, Math.ceil(cx + R * 2));
      const y0 = Math.max(0, Math.floor(cy - R * 2)), y1 = Math.min(fh - 1, Math.ceil(cy + R * 2));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const d2 = (x - cx) ** 2 + (y - cy) ** 2;
          const wgt = Math.exp(-d2 / (2 * (R * 0.5) ** 2));
          const i = y * fw + x;
          fvx[i] += wgt * motion.pvx * 70;
          fvy[i] += wgt * -motion.pvy * 70;
        }
    }
    for (let i = 0; i < fw * fh; i++) {
      fvx[i] *= decay;
      fvy[i] *= decay;
      const j = i * 4;
      fdata[j] = clamp(0.5 + fvx[i] * 0.5) * 255;
      fdata[j + 1] = clamp(0.5 + fvy[i] * 0.5) * 255;
      fdata[j + 2] = 128;
      fdata[j + 3] = 255;
    }
    this.flowTex.needsUpdate = true;
  }

  /* ───────── frame ───────── */
  render(time: number, dt: number) {
    if (this.disposed) return;
    this.time = time;
    this.monitor(dt);
    this.stepFlow();

    const { w, h } = this;
    const hero = motion.hero;
    const reduced = motion.reduced;
    this.shared.uVelBend.value += (motion.vel - this.shared.uVelBend.value) * 0.12;

    // camera: small pointer parallax + slow dolly with scroll
    const cx = (motion.px - 0.5) * 46 * (reduced ? 0 : 1);
    const cy = (motion.py - 0.5) * -26 * (reduced ? 0 : 1);
    this.camera.position.x += (cx - this.camera.position.x) * 0.06;
    this.camera.position.y += (cy - this.camera.position.y) * 0.06;
    this.camera.position.z = D - hero * 60;
    this.camera.lookAt(0, 0, 0);

    // atmosphere
    const b = this.bgU;
    b.uTime.value = time;
    b.uScroll.value = motion.page;
    b.uVel.value = motion.vel;
    b.uHero.value = 1 - hero;
    b.uLightK.value = this.lightK.v;
    const lx = lerp(0.5, motion.px, 0.55);
    const ly = lerp(0.72, 1 - motion.py, 0.45);
    this.lightPos.x += (lx - this.lightPos.x) * 0.05;
    this.lightPos.y += (ly - this.lightPos.y) * 0.05;
    (b.uLight.value as THREE.Vector2).set(this.lightPos.x, this.lightPos.y - hero * 0.25);

    // title + portrait (only while the hero is still on screen)
    const heroVisible = hero < 1;
    if (this.title) this.title.visible = heroVisible;
    if (this.portrait) this.portrait.visible = heroVisible;
    if (this.title && this.portrait && heroVisible) {
      const tb = this.title.userData.base;
      const tz = -280;
      const ts = (D - tz) / D;
      const lift = hero * h * 0.32;
      this.title.position.set(0, h / 2 - tb.cy + lift * 0.55, tz);
      this.title.scale.set(tb.tw * ts, tb.th * ts, 1);
      this.title.position.x = (motion.px - 0.5) * -18;
      this.titleU!.uTime.value = time;
      this.titleU!.uReveal.value = this.intro.title;
      this.titleU!.uVel.value = motion.vel;
      this.titleU!.uOut.value = clamp(hero * 1.3);
      (this.titleU!.uPtr.value as THREE.Vector2).set(motion.px, 1 - motion.py);

      const pb = this.portrait.userData.base;
      const pz = 0;
      this.portrait.position.set(0, h / 2 - pb.cy + hero * h * 0.14, pz);
      this.portrait.scale.set(pb.pw * (1 + hero * 0.06), pb.ph * (1 + hero * 0.06), 1);
      this.portrait.rotation.y = (motion.px - 0.5) * 0.09 * (reduced ? 0 : 1);
      this.portrait.rotation.x = (motion.py - 0.5) * 0.03 * (reduced ? 0 : 1);

      // pointer -> portrait uv, smoothed; the lens swells when you are over the subject
      const r = this.heroRect;
      const ux = (motion.px * w - r.x) / r.w;
      const uy = 1 - (motion.py * h - r.y) / r.h;
      const over = ux > -0.1 && ux < 1.1 && uy > -0.05 && uy < 1.05 && !motion.touch;
      let tx = ux, ty = uy, tr = over ? 1.0 : 0.0;
      if (motion.touch || reduced) {
        // gentle autonomous sweep across the face for touch devices
        tx = 0.52 + Math.sin(time * 0.5) * 0.16;
        ty = 0.8 + Math.cos(time * 0.37) * 0.07;
        tr = reduced ? 0 : 0.75;
      }
      this.lens.x += (tx - this.lens.x) * 0.16;
      this.lens.y += (ty - this.lens.y) * 0.16;
      this.lens.r += (tr - this.lens.r) * 0.09;
      const p = this.portraitU!;
      p.uTime.value = time;
      p.uReveal.value = this.intro.portrait;
      p.uOut.value = clamp(hero * 1.2);
      p.uLens.value = this.lens.r;
      p.uVel.value = motion.vel;
      (p.uPtr.value as THREE.Vector2).set(this.lens.x, this.lens.y);
    }
    if (this.dust && this.dustU) {
      this.dustU.uTime.value = time;
      this.dustU.uScroll.value = motion.page * 3.2;
      (this.dustU.uPtr.value as THREE.Vector2).set(motion.px, 1 - motion.py);
    }

    // DOM-synced media
    const mx = motion.px * w;
    const my = motion.py * h;
    this.media.forEach((m) => {
      const r = m.el.getBoundingClientRect();
      const on = r.bottom > -80 && r.top < h + 80 && r.width > 4 && r.height > 4;
      m.mesh.visible = on;
      if (!on) return;
      m.mesh.scale.set(r.width, r.height, 1);
      m.mesh.position.set(r.left + r.width / 2 - w / 2, h / 2 - (r.top + r.height / 2), 0);
      const inside = mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom && !motion.touch;
      m.hover += ((inside ? 1 : 0) - m.hover) * 0.1;
      const target = r.top < h * 0.88 ? 1 : 0;
      m.reveal += (reduced ? 1 - m.reveal : (target - m.reveal) * 0.045);
      if (m.reveal > 0.999) m.reveal = 1;
      const nx = (mx - r.left) / r.width, ny = 1 - (my - r.top) / r.height;
      (m.u.uMouse.value as THREE.Vector2).set(nx, ny);
      (m.u.uRes.value as THREE.Vector2).set(r.width, r.height);
      (m.u.uSize.value as THREE.Vector2).set(r.width, r.height);
      m.u.uHover.value = m.hover;
      m.u.uReveal.value = m.reveal;
      m.u.uTime.value = time;
      m.u.uVel.value = motion.vel;
      // real perspective tilt: static angle + pointer-driven lean on hover
      const ty = m.tilt + (inside ? (nx - 0.5) * 0.22 : 0);
      const tx = inside ? -(ny - 0.5) * 0.16 : 0;
      m.rot.y += (ty - m.rot.y) * 0.08;
      m.rot.x += (tx - m.rot.x) * 0.08;
      m.mesh.rotation.set(m.rot.x, m.rot.y, 0);
    });

    const pm = this.postMat.uniforms;
    pm.uTime.value = time;
    pm.uVel.value = motion.vel;

    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCam);
  }

  dispose() {
    this.disposed = true;
    this.media.forEach((m) => {
      m.mesh.geometry.dispose();
      (m.mesh.material as THREE.Material).dispose();
    });
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | undefined;
      if (mat) mat.dispose();
    });
    this.rt.dispose();
    this.flowTex.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}
