'use client';
import { useEffect, useState } from 'react';
import { identity } from '../data/content';
import { safe } from '../data/util';

type Day = { date: string; level: number };
type Activity = { calendar: Day[] | null; commits: { repo: string; sha: string; url: string; message: string; date: string }[] };
const levels = ['rgba(236,230,218,.07)', '#3a3023', '#6b5a40', '#b99d72', '#e9dcc4'];

export default function Code() {
  const [a, setA] = useState<Activity | null>(null);
  const [failed, setFailed] = useState(false);
  const [sel, setSel] = useState<Day | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    fetch('/api/github-activity', { signal: ac.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((v) => !ac.signal.aborted && setA(v))
      .catch(() => !ac.signal.aborted && setFailed(true));
    return () => ac.abort();
  }, []);

  const days = a?.calendar || [];
  const offset = days.length ? new Date(days[0].date + 'T00:00:00Z').getUTCDay() : 0;
  const active = days.filter((d) => d.level > 0).length;
  const weeks = Math.ceil((days.length + offset) / 7);

  return (
    <section id="code" className="code" data-scene data-tone="ink">
      <div className="wrap">
        <p className="eyebrow" data-split="lines">07 · Development record</p>
        <h2 className="statement" data-split="chars">The work continues.</h2>
        <p className="lede">Public GitHub activity, read live from GitHub. Nothing here is edited.</p>

        <div className="gbar">
          <a href={identity.github} target="_blank" rel="noreferrer" data-cursor="Open">@pranav-deokar ↗</a>
          <span>{days.length ? `${active} active days in the last year` : failed ? 'Activity unavailable right now' : 'Loading public activity…'}</span>
        </div>

        {days.length > 0 && (
          <>
            <div className="heat" role="group" aria-label="GitHub contribution activity by day">
              <svg viewBox={`0 0 ${weeks * 16 + 4} 134`} preserveAspectRatio="xMinYMid meet">
                {days.map((d, i) => {
                  const w = Math.floor((i + offset) / 7), r = (i + offset) % 7;
                  return (
                    <rect
                      key={d.date}
                      x={w * 16 + 2} y={r * 18 + 4} width="12" height="14" rx="2"
                      fill={levels[d.level] || levels[0]}
                      style={{ ['--w' as string]: w / weeks }}
                      tabIndex={0}
                      aria-label={`${d.date}, activity level ${d.level} of 4`}
                      onPointerEnter={() => setSel(d)}
                      onFocus={() => setSel(d)}
                    />
                  );
                })}
              </svg>
            </div>
            <p className="gday">{sel ? `${sel.date} · activity level ${sel.level} / 4` : 'Hover or focus a day to inspect it.'}</p>
          </>
        )}

        <ul className="commits">
          {(a?.commits || []).slice(0, 6).map((c) => (
            <li key={c.repo + c.sha}>
              <a href={safe(c.url) || identity.github} target="_blank" rel="noreferrer" data-cursor="Open">
                <code>{c.sha}</code>
                <span>{c.message}<em>{c.repo} · {c.date.slice(0, 10)}</em></span>
                <i aria-hidden="true">↗</i>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
