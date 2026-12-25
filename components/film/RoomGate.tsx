'use client';
import { useEffect, useState } from 'react';
import Film from './Film';
import Room from './chapters/Room';
import Lightbox from './chapters/Lightbox';
import Seo from './Seo';
import Hero from './chapters/Hero';
import Capabilities from './chapters/Capabilities';
import Work from './chapters/Work';
import Research from './chapters/Research';
import Journey from './chapters/Journey';
import Stack from './chapters/Stack';
import Evidence from './chapters/Evidence';
import Code from './chapters/Code';
import Contact from './chapters/Contact';
import Marquee from './chapters/Marquee';

/** The room is the site. If WebGL cannot start, the same content is served as a plain scrolling page. */
export default function RoomGate() {
  const [m, setM] = useState<'boot' | 'room' | 'static'>('boot');
  useEffect(() => {
    let ok = false;
    try { const c = document.createElement('canvas'); const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null; ok = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { ok = false; }
    setM(ok ? 'room' : 'static');
  }, []);
  if (m === 'boot') return <div className="pf" style={{ minHeight: '100svh', background: '#05060a' }}><Seo /></div>;
  if (m === 'room') return (<Film bare><Seo /><Room onFail={() => setM('static')} /><Lightbox /></Film>);
  return (
    <Film>
      <Hero />
      <Capabilities />
      <Marquee words={['Perception', 'Reasoning', 'Data', 'Software', 'Edge']} />
      <Work />
      <Research />
      <Journey />
      <Stack />
      <Evidence />
      <Code />
      <Contact />
      <Lightbox />
    </Film>
  );
}
