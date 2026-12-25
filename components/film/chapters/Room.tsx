'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPlan, cardOpacity, roomChapters, type Doc } from '../world/plan';
import { createRoom, type RoomApi, type RoomData } from '../world/room';
import { fontsReady } from '../world/pages';
import { motion, clamp } from '../motion/store';
import { inspect, safe, type Item } from '../data/util';
import '../room.css';

const raceTo = <T,>(p: Promise<T>, ms: number, fb: T) => Promise.race([p, new Promise<T>((r) => setTimeout(() => r(fb), ms))]);
const getJson = async (u: string, ac: AbortSignal) => { try { const r = await fetch(u, { signal: ac }); if (!r.ok) throw new Error(); return await r.json(); } catch { return null; } };
const fmtDate = (s?: string) => { if (!s) return undefined; const d = new Date(s); return isNaN(+d) ? undefined : new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' }).format(d); };
const toDoc = (d: Item): Doc => ({ id: d.id, title: d.title, issuer: d.issuer || d.organization, description: d.description, image: safe(d.image_url || d.certificate_url), link: safe(d.credential_url || d.certificate_url), date: fmtDate(d.event_date || d.issue_date) });

export default function Room({ onFail }: { onFail: () => void }) {
  const sec = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [boot, setBoot] = useState<RoomData | null>(null);

  /* 1. gather everything the room needs before building it */
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      /* warm the cache for the 3D props while the data loads */
      ['AnisotropyBarnLamp', 'ChronographWatch', 'BoomBox', 'DiffuseTransmissionPlant'].forEach((m) => fetch(`/models/${m}.glb`, { signal: ac.signal }).catch(() => {}));
      const g = (u: string) => raceTo(getJson(u, ac.signal), 2000, null);
      const [certs, ach, soc, gh] = await Promise.all([g('/api/certifications'), g('/api/achievements'), g('/api/socials'), g('/api/github-activity')]);
      await raceTo(fontsReady(), 1200, undefined);
      if (ac.signal.aborted) return;
      const list = (v: unknown) => (Array.isArray(v) ? (v as Item[]) : []);
      const docs = [...list(certs), ...list(ach)].filter((d) => d.title && d.visible !== false).map(toDoc);
      const socials = list(soc).filter((s) => s.visible !== false && safe(s.url) && !['github', 'linkedin', 'email', 'mail'].includes((s.platform || '').toLowerCase())).map((s) => ({ platform: s.platform || 'Link', url: safe(s.url)! }));
      setBoot({ docs, socials, activity: (gh as RoomData['activity']) || null, failed: !gh });
    })();
    return () => ac.abort();
  }, []);

  const plan = useMemo(() => (boot ? buildPlan(boot.docs) : null), [boot]);

  /* 2. build the room and drive it from scroll */
  useEffect(() => {
    if (!plan || !boot) return;
    const el = host.current!, s = sec.current!;
    let api: RoomApi;
    try {
      api = createRoom(el, el.clientWidth || 1, el.clientHeight || 1, plan, boot, {
        onNav: (id) => window.dispatchEvent(new CustomEvent('pf:goto', { detail: id })),
        onInspect: (src, alt) => inspect(src, alt),
        onHover: (label) => { el.dataset.cursor = label || ''; el.classList.toggle('is-hot', !!label); },
      });
    } catch (e) { console.warn('[portfolio] the room could not start', e); onFail(); return; }
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => { ptr.x = e.clientX / window.innerWidth - 0.5; ptr.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener('pointermove', onMove, { passive: true });
    const hostMove = (e: PointerEvent) => api.move(e.clientX, e.clientY);
    const hostClick = (e: MouseEvent) => api.click(e.clientX, e.clientY);
    el.addEventListener('pointermove', hostMove); el.addEventListener('click', hostClick);
    const ro = new ResizeObserver(() => api.resize(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)));
    ro.observe(el);

    const cards = Array.from(s.querySelectorAll<HTMLElement>('[data-card]'));
    const statEls = cards.map((c) => Array.from(c.querySelectorAll<HTMLElement>('[data-v]')));
    const dots = Array.from(s.querySelectorAll<HTMLElement>('[data-dot]'));
    const bar = s.querySelector<HTMLElement>('.room-prog i');
    const ops: number[] = new Array(plan.poses.length).fill(0);
    const prevOp: number[] = new Array(plan.poses.length).fill(-1);
    let vis = true, raf = 0, xs = -1, readySent = false, last = performance.now();
    const t0 = last;
    const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; }, { rootMargin: '5% 0px' });
    io.observe(s);
    const sendReady = () => { if (readySent) return; readySent = true; window.dispatchEvent(new Event('pf:ready')); };
    const readyTimer = window.setTimeout(sendReady, 4500);
    let frames = 0, activeStop = -1;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!vis) return;
      const vh = window.innerHeight / 100;
      const target = clamp((motion.y - s.offsetTop) / vh, 0, plan.total);
      xs = xs < 0 ? target : xs + (target - xs) * (1 - Math.exp(-dt * 6.5));
      if (Math.abs(target - xs) < 0.002) xs = target;
      ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 3)); ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 3));
      api.update(xs, { x: ptr.sx, y: ptr.sy }, (now - t0) / 1000, dt);
      api.render();
      if (++frames === 3 && api.loaded()) sendReady();
      if (frames > 3 && !readySent && api.loaded()) sendReady();

      cardOpacity(plan, xs, ops);
      plan.poses.forEach((p, i) => {
        const c = cards[i]; if (!c) return;
        const o = Math.round(ops[i] * 200) / 200;
        if (o === prevOp[i]) return; prevOp[i] = o;
        c.style.opacity = String(o);
        c.style.visibility = o < 0.005 ? 'hidden' : 'visible';
        c.style.transform = `translate3d(0, ${(1 - o) * 22}px, 0)`;
        c.style.pointerEvents = o > 0.7 ? 'auto' : 'none';
        const se = statEls[i];
        if (se.length) { const e = 1 - Math.pow(1 - clamp(o * 1.25), 3); se.forEach((n) => { const v = Number(n.dataset.v), d = Number(n.dataset.d); n.textContent = (v * e).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }); }); }
      });
      let si = 0; plan.stops.forEach((st, i) => { if (xs >= st.at - 1) si = i; });
      if (si !== activeStop) { activeStop = si; dots.forEach((d, i) => d.classList.toggle('is-on', i === si)); }
      if (bar) bar.style.transform = `scaleX(${xs / plan.total})`;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(readyTimer); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove); el.removeEventListener('pointermove', hostMove); el.removeEventListener('click', hostClick);
      api.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan]);

  return (
    <section ref={sec} className="room" aria-label="Pranav Deokar's portfolio, told as a walk around a desk" style={{ height: plan ? `${plan.total + 100}svh` : '100svh' }}>
      <div className="room-pin">
        <div className="room-gl-host" ref={host} />
        <div className="room-vig" aria-hidden="true" />
        {plan && plan.poses.map((p, i) => p.card && (
          <article key={i} data-card={i} className={'rc' + (p.card.hero ? ' rc-hero' : '')} style={{ opacity: 0, visibility: 'hidden' }}>
            <p className="rc-k">{p.card.kicker}</p>
            {p.card.hero ? <h1 className="rc-t">{p.card.title}</h1> : <h2 className="rc-t">{p.card.title}</h2>}
            <p className="rc-p">{p.card.text}</p>
            {p.card.stats && (
              <div className="rc-stats">
                {p.card.stats.map((s) => (<div key={s.l}><b><span data-v={s.v} data-d={s.d}>{s.v}</span>{s.s && <small>{s.s}</small>}</b><span>{s.l}</span></div>))}
              </div>
            )}
            {p.card.chips && <ul className="rc-chips">{p.card.chips.map((c) => <li key={c}>{c}</li>)}</ul>}
            {p.card.links && p.card.links.length > 0 && (
              <div className="rc-links">
                {p.card.links.map((l) => l.href
                  ? <a key={l.label} href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} data-cursor="Open">{l.label}</a>
                  : l.inspect
                    ? <button key={l.label} type="button" onClick={() => inspect(l.inspect!.src, l.inspect!.alt)} data-cursor="Inspect">{l.label}</button>
                    : <button key={l.label} type="button" onClick={() => navigator.clipboard?.writeText(l.copy || '').catch(() => {})} data-cursor="Copy">{l.label}</button>)}
              </div>
            )}
            {p.card.fine && <p className="rc-fine">{p.card.fine}</p>}
            {p.card.hero && <p className="rc-scroll" aria-hidden="true"><i /> Scroll</p>}
          </article>
        ))}
        {plan && (
          <nav className="room-rail" aria-label="Objects in the room">
            {plan.stops.map((st) => (
              <button key={st.id} data-dot type="button" onClick={() => window.dispatchEvent(new CustomEvent('pf:goto', { detail: st.id }))} aria-label={st.label} data-cursor={st.label}><i /><span>{st.label}</span></button>
            ))}
          </nav>
        )}
        <div className="room-prog" aria-hidden="true"><i /></div>
      </div>
      {plan && plan.stops.map((st, i) => <div key={st.id} id={st.id} className="room-anchor" aria-hidden="true" style={{ position: 'absolute', top: `${st.at}svh`, height: `${Math.max(1, st.end - st.at) + (i === plan.stops.length - 1 ? 100 : 0)}svh` }} />)}
    </section>
  );
}
