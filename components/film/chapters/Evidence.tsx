'use client';
import { useState } from 'react';
import { safe, useApi, inspect } from '../data/util';

export default function Evidence() {
  const data = useApi(['certifications', 'achievements']);
  const docs = [...(data.certifications || []), ...(data.achievements || [])].filter((d) => d.title);
  const [i, setI] = useState(0);
  const cur = docs.length ? docs[i % docs.length] : null;
  const img = safe(cur?.image_url || cur?.certificate_url);
  const link = safe(cur?.credential_url || cur?.certificate_url);
  const isImg = !!img && !/\.(pdf|mp4|webm|mov)(\?|$)/i.test(img);

  return (
    <section id="evidence" className="evidence" data-scene data-tone="gold">
      <div className="wrap">
        <p className="eyebrow" data-split="lines">06 · Evidence</p>
        <h2 className="statement" data-split="chars">The documented record.</h2>

        <div className="ledger">
          <div>
            <p className="tag">Registered industrial design</p>
            <h3>Floating waste collection boat</h3>
            <p className="big">512756-001</p>
            <p>Class 12-06 · registered 9 August 2026 · jointly registered with the team and guide.</p>
          </div>
          <div>
            <p className="tag">Research acceptance</p>
            <h3>ICIP 2027, oral presentation</h3>
            <p className="big">25–27 Feb 2027</p>
            <p>VIT Pune · Sensors and IoT track · accepted, not yet published.</p>
          </div>
        </div>

        {cur && (
          <div className="vault">
            <p className="tag">Certificates and recognition · {docs.length}</p>
            <div className="vault-body">
              <ul className="vault-index">
                {docs.map((d, n) => (
                  <li key={d.id}>
                    <button type="button" aria-pressed={n === i % docs.length} onClick={() => setI(n)} data-cursor="">
                      <small>{String(n + 1).padStart(2, '0')}</small>
                      <span>{d.title}<em>{d.issuer || d.organization || 'Recognition'}</em></span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="vault-doc" key={cur.id}>
                {isImg ? (
                  <button type="button" onClick={() => inspect(img!, cur.title)} data-cursor="Inspect" aria-label={'Inspect ' + cur.title}>
                    <img src={img} alt={cur.title} loading="lazy" decoding="async" onError={(e) => ((e.currentTarget.style.display = 'none'))} />
                  </button>
                ) : null}
                <h3>{cur.title}</h3>
                {cur.description && <p>{cur.description}</p>}
                {link && <a className="textlink" href={link} target="_blank" rel="noreferrer">View original ↗</a>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
