'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { identity } from '../data/content';
import { motion, clamp } from '../motion/store';

const FOV = 38;

/* ───────── shaders ───────── */
const vert = /* glsl */ `
attribute vec3 aA; attribute vec3 aB; attribute vec3 aC; attribute vec4 aR;
uniform float uT; uniform float uS; uniform float uPx; uniform float uFade; uniform vec3 uPtr; uniform float uRot;
varying float vA; varying vec3 vCol;
vec3 rotY(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z); }
void main(){
  float s = uS;
  float t1 = smoothstep(0., 1., clamp(s * 1.45 - aR.x * .45, 0., 1.));
  float t2 = smoothstep(0., 1., clamp((s - 1.) * 1.45 - aR.y * .45, 0., 1.));
  vec3 b = rotY(aB, uRot + uT * .08);
  vec3 c = aC;
  c.y += sin(c.x * 1.1 + uT * .7) * .28 + cos(c.z * 1.3 + uT * .55) * .22;
  vec3 p = mix(aA, b, t1);
  p = mix(p, c, t2);
  float mid = t1 * (1. - t2);
  float amp = .014 + .05 * mid + .02 * (1. - t1);
  p += vec3(sin(uT * .6 + aR.z * 6.28), cos(uT * .5 + aR.w * 6.28), sin(uT * .4 + aR.x * 6.28)) * amp;
  /* pointer: parts the letters like water, nudges the sphere */
  vec2 d = p.xy - uPtr.xy; float r = length(d) + .0001;
  float push = smoothstep(.95, 0., r);
  p.xy += d / r * push * .3 * (1. - t2 * .8);
  p.z += push * .5 * (1. - t2);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float depth = 9. / max(-mv.z, .5);
  gl_PointSize = uPx * (1.1 + aR.w * 1.9) * depth * (1. + push * .9 + t2 * .7) * uFade;
  vec3 gold = vec3(.86, .62, .33); vec3 pale = vec3(1., .88, .66); vec3 cool = vec3(.42, .62, .72);
  vCol = mix(gold, pale, aR.z * .8 + push * .4);
  vCol = mix(vCol, cool, mid * aR.y * .35);
  vA = (.5 + .5 * aR.w) * (.7 + .3 * depth) * uFade;
}`;
const frag = /* glsl */ `
varying float vA; varying vec3 vCol;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, 0., d); a *= a;
  gl_FragColor = vec4(vCol * a, a * vA);
}`;

function buildTargets(N: number, aspect: number, font: string) {
  /* A: name sampled from text */
  const cw = 1600, ch = 700;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = `300 330px ${font}`;
  g.fillText('Pranav', 20, 300);
  g.fillText('Deokar', 270, 620);
  const px = g.getImageData(0, 0, cw, ch).data;
  const pts: number[] = [];
  for (let y = 0; y < ch; y += 2) for (let x = 0; x < cw; x += 2) if (px[(y * cw + x) * 4 + 3] > 140) pts.push(x, y);
  const visW = 2 * Math.tan((FOV * Math.PI) / 360) * 9 * aspect;
  const wide = aspect > 1.1;
  const worldW = Math.min(visW * (wide ? 0.78 : 0.9), 13);
  const k = worldW / 1200; /* ~1200px of canvas is the used text width */
  const A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3), R = new Float32Array(N * 4);
  const cxm = wide ? -visW * 0.06 : 0;
  for (let i = 0; i < N; i++) {
    const j = (Math.random() * (pts.length / 2)) | 0;
    A[i * 3] = (pts[j * 2] - 610) * k + cxm + (Math.random() - 0.5) * 0.03;
    A[i * 3 + 1] = -(pts[j * 2 + 1] - 330) * k + (Math.random() - 0.5) * 0.03 + 0.1;
    A[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
    /* B: lattice sphere, shell plus a loose core */
    const shell = Math.random() < 0.74;
    const u = Math.random() * 2 - 1, th = Math.random() * 6.2832;
    const rr = (shell ? 1 : Math.cbrt(Math.random()) * 0.92) * (wide ? 2.7 : 2.0);
    const sq = Math.sqrt(1 - u * u);
    B[i * 3] = sq * Math.cos(th) * rr + (wide ? 2.2 : 0);
    B[i * 3 + 1] = u * rr + (wide ? 0 : 1.6);
    B[i * 3 + 2] = sq * Math.sin(th) * rr;
    /* C: data surface */
    C[i * 3] = (Math.random() - 0.5) * 22;
    C[i * 3 + 1] = -1.9;
    C[i * 3 + 2] = -14 + Math.random() * 17;
    R[i * 4] = Math.random(); R[i * 4 + 1] = Math.random(); R[i * 4 + 2] = Math.random(); R[i * 4 + 3] = Math.random();
  }
  return { A, B, C, R };
}

const stages = [
  { k: '01', t: 'Perception', d: 'YOLO on a Raspberry Pi, reading a lake for floating waste.' },
  { k: '02', t: 'Reasoning', d: 'Agents that retrieve, choose tools and answer from your own documents.' },
  { k: '03', t: 'Data', d: 'Pipelines that stop bad records before they reach a table.' },
];

export default function Hero() {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [gl, setGl] = useState(false);

  useEffect(() => {
    const el = host.current, sec = root.current;
    if (!el || !sec) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' }); } catch { return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'hero-gl';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
    const look = new THREE.Vector3();
    const u = {
      uT: { value: 0 }, uS: { value: 0 }, uPx: { value: 1 }, uFade: { value: 0 }, uRot: { value: 0 },
      uPtr: { value: new THREE.Vector3(99, 99, 0) },
    };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    let points: THREE.Points | null = null, geo: THREE.BufferGeometry | null = null;
    let W = 1, H = 1, disposed = false;
    const ptr = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5 };

    const build = () => {
      const light = W < 700 || (navigator.hardwareConcurrency || 4) <= 4;
      const N = light ? 22000 : 52000;
      const t = buildTargets(N, W / H, '"Fraunces Variable", "Iowan Old Style", Georgia, serif');
      if (points) { scene.remove(points); geo?.dispose(); }
      geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(t.A, 3));
      geo.setAttribute('aA', new THREE.BufferAttribute(t.A, 3));
      geo.setAttribute('aB', new THREE.BufferAttribute(t.B, 3));
      geo.setAttribute('aC', new THREE.BufferAttribute(t.C, 3));
      geo.setAttribute('aR', new THREE.BufferAttribute(t.R, 4));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
      points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      scene.add(points);
    };
    const size = () => {
      const r = el.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
      u.uPx.value = dpr * (W < 700 ? 1.5 : 2.1);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      if (!disposed) build();
    };
    const fontReady = document.fonts?.load ? document.fonts.load('300 120px "Fraunces Variable"').catch(() => null) : Promise.resolve();
    fontReady.then(() => { if (!disposed) size(); });
    const ro = new ResizeObserver(() => { if (!disposed && points) size(); });
    ro.observe(el);
    const move = (e: PointerEvent) => { ptr.x = e.clientX / window.innerWidth; ptr.y = e.clientY / window.innerHeight; };
    window.addEventListener('pointermove', move, { passive: true });

    const caps = Array.from(sec.querySelectorAll<HTMLElement>('[data-stage]'));
    const bar = sec.querySelector<HTMLElement>('.hero-rail i');
    let raf = 0, visible = true, t0 = performance.now(), started = false, sm = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(sec);
    const ease = (x: number) => x * x * (3 - 2 * x);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || !points) return;
      const t = (performance.now() - t0) / 1000;
      const span = Math.max(1, sec.offsetHeight - window.innerHeight);
      const p = clamp((motion.y - sec.offsetTop) / span);
      sm += (p - sm) * 0.09;
      if (!started) { started = true; setGl(true); }
      ptr.sx += (ptr.x - ptr.sx) * 0.08; ptr.sy += (ptr.y - ptr.sy) * 0.08;
      const halfH = Math.tan((FOV * Math.PI) / 360) * 9, halfW = halfH * cam.aspect;
      u.uPtr.value.set((ptr.sx * 2 - 1) * halfW, -(ptr.sy * 2 - 1) * halfH, 0);
      u.uT.value = reduced ? 0 : t;
      const intro = reduced ? 1 : Math.min(1, t / 2.2);
      u.uFade.value = (1 - Math.pow(1 - intro, 3)) * (1 - ease(clamp((sm - 0.9) / 0.1)) * 0.9);
      /* stages: 0 name → 1 lattice sphere → 2 data surface */
      u.uS.value = reduced ? 0 : clamp(sm / 0.86) * 2;
      u.uRot.value = sm * 2.4;
      const s = u.uS.value, c2 = ease(clamp(s - 1));
      cam.position.set((ptr.sx - 0.5) * 0.5, 0.3 * ease(clamp(s)) + c2 * 0.7 - (ptr.sy - 0.5) * 0.3, 9 - ease(clamp(s)) * 0.6 - c2 * 2.5);
      look.set(0, -c2 * 1.1, -c2 * 3);
      cam.lookAt(look);
      renderer.render(scene, cam);
      caps.forEach((n) => {
        const i = Number(n.dataset.stage);
        const mid = [0.2, 0.47, 0.75][i - 1] ?? 0;
        const o = clamp(1 - Math.abs(sm - mid) / 0.12);
        n.style.opacity = String(o);
        n.style.transform = `translateY(${(1 - o) * (sm < mid ? 28 : -28)}px)`;
      });
      if (bar) bar.style.transform = `scaleY(${sm})`;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', move);
      geo?.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  return (
    <section id="home" ref={root} className={`hero${gl ? ' has-gl' : ''}`} data-tone="ink" aria-label="Opening">
      <div className="hero-sticky">
        <div className="hero-stage" ref={host} />
        <p className="eyebrow hero-top">{identity.role} <i /> Kopargaon, India</p>
        <h1 className="hero-name" aria-label="Pranav Deokar">
          <span className="hw">Pranav</span>
          <span className="hw">Deokar</span>
        </h1>
        <div className="hero-foot">
          <p className="hero-line">Intelligent software and data-driven systems, from vision on a boat to agents that reason over your own documents.</p>
          <div className="hero-row">
            <a className="hero-link" href="#work" data-cursor="Work">See the work <span aria-hidden="true">↓</span></a>
            <a className="hero-link quiet" href="#contact" data-cursor="Contact">Get in touch</a>
          </div>
        </div>
        {stages.map((s, i) => (
          <div className="hero-cap" data-stage={i + 1} key={s.k} aria-hidden="true">
            <span className="hero-capk">{s.k} / 03</span>
            <b>{s.t}</b>
            <p>{s.d}</p>
          </div>
        ))}
        <div className="hero-rail" aria-hidden="true"><i /><span>Scroll</span></div>
      </div>
    </section>
  );
}
