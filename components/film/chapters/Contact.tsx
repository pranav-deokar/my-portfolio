'use client';
import { useEffect, useState } from 'react';
import { identity, resumes } from '../data/content';
import { safe, useApi } from '../data/util';

export default function Contact() {
  const data = useApi(['socials']);
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState('');

  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
    f();
    const t = setInterval(f, 15000);
    return () => clearInterval(t);
  }, []);

  const extra = (data.socials || []).filter((s) => s.visible !== false && safe(s.url) && !['github', 'linkedin', 'email', 'mail'].includes((s.platform || '').toLowerCase()));

  return (
    <div className="contact-curtain">
    <footer id="contact" className="contact" data-scene data-tone="gold">
      <div className="wrap">
        <p className="eyebrow" data-split="lines">08 · Contact</p>
        <h2 className="statement big" data-split="chars">Make the next move.</h2>
        <p className="lede">Open to AI/ML, data science, analytics engineering and AI-native software engineering roles.</p>

        <a className="mail" href={'mailto:' + identity.email} data-magnetic="0.18" data-cursor="Write">
          {identity.email}<span aria-hidden="true">↗</span>
        </a>

        <div className="clinks">
          <a href={identity.github} target="_blank" rel="noreferrer" data-magnetic="0.3">GitHub ↗</a>
          <a href={identity.linkedin} target="_blank" rel="noreferrer" data-magnetic="0.3">LinkedIn ↗</a>
          {extra.map((s) => <a key={s.id} href={safe(s.url)} target="_blank" rel="noreferrer" data-magnetic="0.3">{s.platform} ↗</a>)}
          <button
            type="button"
            data-magnetic="0.3"
            onClick={async () => {
              try { await navigator.clipboard.writeText(identity.email); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
            }}
          >{copied ? 'Copied ✓' : 'Copy email'}</button>
        </div>

        <div className="resumes">
          <p className="tag">Résumé · tailored by role</p>
          <ul>
            {resumes.map((r) => (
              <li key={r.k}><a href={'/api/resume-download/' + r.k} data-cursor="Download">{r.label}<span aria-hidden="true">↓</span></a></li>
            ))}
          </ul>
        </div>

        <div className="foot">
          <span>{identity.fullName} · Kopargaon, India{time && <> · {time} IST</>}</span>
          <a href="#home">Back to top ↑</a>
        </div>
        <p className="credits">3D models: Anisotropy Barn Lamp © 2023 Wayfair, LLC (CC BY 4.0) · Chronograph Watch, graphiccompressor via Eric Chadwick (CC BY 4.0) · Diffuse Transmission Plant, Rico Cilliers (CC0) with materials by Eric Chadwick, Darmstadt Graphics Group (CC BY 4.0) · BoomBox, Microsoft (CC0). Via the Khronos glTF Sample Assets.</p>
      </div>
    </footer>
    </div>
  );
}
