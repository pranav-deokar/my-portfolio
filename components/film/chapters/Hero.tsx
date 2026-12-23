'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { identity } from '../data/content';
import { motion } from '../motion/store';

const BG = '#0b0a09';
const BONE = '#ece5d8';
const BRASS = '#cdb48a';

/** Hero: huge type drawn into the scene, with a thick glass lens that refracts it. */
function useLens(host: React.RefObject<HTMLDivElement>, onOk: () => void) {
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch { return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setClearColor(BG);
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.className = 'hero-gl';

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    cam.position.z = 9;

    /* type plane, fills the view so the glass has something opaque to refract */
    const tex = new THREE.CanvasTexture(document.createElement('canvas'));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const uni = { uTex: { value: tex }, uP: { value: 0 }, uBg: { value: new THREE.Color(BG) } };
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec2 vUv; uniform sampler2D uTex; uniform float uP; uniform vec3 uBg;
          void main(){
            vec4 t = texture2D(uTex, vUv);
            float m = 1. - smoothstep(uP - .35, uP, (1. - vUv.y) * .9 + vUv.x * .12);
            vec3 c = mix(uBg, t.rgb, clamp(m, 0., 1.));
            gl_FragColor = vec4(c, 1.);
            #include <colorspace_fragment>
          }`,
        toneMapped: false,
      }),
    );
    plane.position.z = -2;
    scene.add(plane);

    /* the lens */
    const geo = new THREE.TorusGeometry(1, 0.46, 96, 220);
    const lu = { uTex: { value: tex }, uRes: { value: new THREE.Vector2(1, 1) }, uBrass: { value: new THREE.Color(BRASS) }, uBg: { value: new THREE.Color(BG) }, uP: uni.uP };
    const mat = new THREE.ShaderMaterial({
      uniforms: lu,
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; uniform sampler2D uTex; uniform vec2 uRes; uniform vec3 uBrass; uniform vec3 uBg; uniform float uP;
        vec3 srgb(vec3 c){ return pow(c, vec3(1./2.2)); }
        float sweep(vec2 uv){ return 1. - smoothstep(uP - .35, uP, (1. - uv.y) * .9 + uv.x * .12); }
        vec3 tx(vec2 uv){ vec3 t = texture2D(uTex, uv).rgb; return mix(uBg, t, sweep(uv)); }
        void main(){
          vec3 n = normalize(vN); vec3 v = normalize(vV);
          vec2 suv = gl_FragCoord.xy / uRes;
          float f = pow(1. - max(dot(n, v), 0.), 2.4);
          vec2 off = -n.xy * (.05 + f * .035);
          vec3 col = vec3(tx(suv + off * 1.00).r, tx(suv + off * 1.018).g, tx(suv + off * 1.036).b);
          col = col * .9 + vec3(.075, .068, .058) + (n.y * .5 + .5) * vec3(.05, .045, .04);
          vec3 l = normalize(vec3(.5, .7, .6));
          float sp = pow(max(dot(reflect(-l, n), v), 0.), 60.);
          float sp2 = pow(max(dot(reflect(-normalize(vec3(-.6,-.2,.5)), n), v), 0.), 40.);
          col += uBrass * f * .55 + vec3(1.) * sp * .9 + uBrass * sp2 * .4;
          col = mix(col, uBg, f * .15);
          gl_FragColor = vec4(col, 1.);
        }`,
    });
    const lens = new THREE.Mesh(geo, mat);
    scene.add(lens);

    let W = 1, H = 1, scaleK = 1;
    const draw = () => {
      const c = tex.image as HTMLCanvasElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      const g = c.getContext('2d')!;
      g.scale(dpr, dpr);
      g.fillStyle = BG; g.fillRect(0, 0, W, H);
      const fs = Math.max(64, Math.min(W * 0.145, 270));
      g.font = `300 ${fs}px "Fraunces Variable", "Iowan Old Style", Georgia, serif`;
      g.textBaseline = 'alphabetic';
      const left = W > 900 ? Math.max(24, W * 0.044) : 20;
      const top = H * 0.5;
      g.fillStyle = BONE;
      g.fillText('Pranav', left - fs * 0.02, top - fs * 0.02);
      g.fillStyle = BRASS;
      g.fillText('Deokar', left + fs * (W > 900 ? 0.55 : 0.25), top + fs * 0.86);
      tex.needsUpdate = true;
    };
    const size = () => {
      const r = el.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(W, H, false);
      const db = renderer.getDrawingBufferSize(new THREE.Vector2()); lu.uRes.value.copy(db);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      const vh = 2 * Math.tan((cam.fov * Math.PI) / 360) * (cam.position.z - plane.position.z);
      plane.scale.set(vh * cam.aspect, vh, 1);
      scaleK = Math.min(1.25, Math.max(0.62, (W / H) * 0.62));
      draw();
    };
    const ready = document.fonts?.load ? document.fonts.load('300 120px "Fraunces Variable"').catch(() => null) : Promise.resolve(null);
    size();
    ready.then(() => { draw(); });
    const ro = new ResizeObserver(size);
    ro.observe(el);

    const m = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5 };
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width; m.y = (e.clientY - r.top) / r.height; };
    window.addEventListener('pointermove', move, { passive: true });

    let visible = true, raf = 0, t0 = performance.now(), started = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(el);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = (performance.now() - t0) / 1000;
      m.sx += (m.x - m.sx) * 0.06; m.sy += (m.y - m.sy) * 0.06;
      if (!started && t > 0.15) { started = true; onOk(); }
      uni.uP.value = reduced ? 1.6 : Math.min(1.6, Math.max(0, (t - 0.5) * 0.7));
      const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, t / 2.4), 3);
      const hero = motion.hero || 0;
      const spin = reduced ? 0 : t * 0.18;
      const rest = reduced ? 0 : Math.sin(t * 0.35) * 0.25;
      lens.position.set(
        ((W > 900 ? 0.1 : 0) + rest + (m.sx - 0.5) * (W > 900 ? 5.2 : 2.4)) * scaleK,
        ((W > 900 ? 0.1 : 1.9) - (m.sy - 0.5) * (W > 900 ? 2.4 : 0.8) + hero * 0.9) * scaleK,
        0,
      );
      lens.rotation.set(0.5 + (m.sy - 0.5) * 0.4 + Math.sin(t * 0.3) * 0.12, (m.sx - 0.5) * 0.7 + Math.sin(t * 0.22) * 0.25, spin * 0.5);
      const s = scaleK * (0.55 + intro * 0.45) * (1 - hero * 0.25);
      lens.scale.setScalar(s * (W > 900 ? 1.2 : 0.85));
      renderer.render(scene, cam);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', move);
      geo.dispose(); mat.dispose(); tex.dispose(); renderer.dispose();
      renderer.domElement.remove();
    };
  }, [host, onOk]);
}

export default function Hero() {
  const host = useRef<HTMLDivElement>(null);
  const [gl, setGl] = useState(false);
  useLens(host, () => setGl(true));

  return (
    <section id="home" className={`hero${gl ? ' has-gl' : ''}`} data-scene data-tone="ink" aria-label="Opening">
      <div className="hero-stage" ref={host} />
      <div className="hero-sticky">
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
          <p className="hero-tags" aria-hidden="true"><span>AI / ML</span><span>Data engineering</span><span>Software</span></p>
        </div>
      </div>
    </section>
  );
}
