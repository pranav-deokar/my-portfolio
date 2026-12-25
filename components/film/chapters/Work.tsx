'use client';
import { aquaLayers, finSteps, gridFeatures, gridPipeline, atomRoles, nexusSteps, projects, media } from '../data/content';
import { inspect } from '../data/util';

type P = (typeof projects)[number];

const Arrow = () => <span aria-hidden="true">↗</span>;

function Head({ p, className = '' }: { p: P; className?: string }) {
  return (
    <header className={'phead ' + className}>
      <p className="pmeta"><b>{p.index}</b><span>{p.kind}</span><span>{p.year}</span></p>
      <h3 className="ptitle" data-split="chars">{p.title}</h3>
      <p className="plead" data-split="lines">{p.lead}</p>
      <ul className="ptags" aria-label="Stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      <p className="pactions">
        {p.live && <a href={p.live} target="_blank" rel="noreferrer" data-magnetic="0.25" data-cursor="Open">Live application <Arrow /></a>}
        {p.repo && <a href={p.repo} target="_blank" rel="noreferrer" data-magnetic="0.25" data-cursor="Open">Source <Arrow /></a>}
        {!p.repo && !p.live && <span className="pnote-inline">Source repository to be published</span>}
      </p>
    </header>
  );
}

function Shot({ m, tilt, tint = 0.06, label }: { m: { src: string; alt: string; w: number; h: number }; tilt: number; tint?: number; label: string }) {
  return (
    <figure className="shot">
      <button type="button" className="shot-frame" onClick={() => inspect(m.src, m.alt)} data-cursor="Inspect" aria-label={'Inspect: ' + m.alt}>
        <img src={m.src} alt={m.alt} width={m.w} height={m.h} data-gl data-tilt={tilt} data-tint={tint} decoding="async" />
      </button>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

/* Schematic plates used by the exploded system view. Conceptual, not CAD. */
function Sprite() {
  const lab = { fontFamily: 'var(--mono)', fontSize: 8, letterSpacing: '.12em', fill: 'currentColor', stroke: 'none' } as const;
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <symbol id="pl-perception" viewBox="0 0 320 200">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <circle cx="104" cy="100" r="62" opacity=".35" /><circle cx="104" cy="100" r="44" /><circle cx="104" cy="100" r="24" opacity=".7" />
            <circle cx="104" cy="100" r="5" fill="currentColor" />
            <path d="M104 30v18M104 152v18M34 100h18M156 100h18" opacity=".5" />
            <circle cx="238" cy="48" r="3" fill="currentColor" /><path d="M226 48a12 12 0 0 1 24 0M218 48a20 20 0 0 1 40 0" opacity=".6" />
            <path d="M226 102h26M238 90v24M228 94l20 16" opacity=".8" />
            <path d="M222 156a16 16 0 0 1 32 0M214 160a26 26 0 0 1 48 0M206 164a36 36 0 0 1 64 0" opacity=".6" />
          </g>
          <text x="104" y="186" textAnchor="middle" style={lab}>CAMERA</text>
          <text x="238" y="30" textAnchor="middle" style={lab}>GPS</text>
          <text x="238" y="132" textAnchor="middle" style={lab}>IMU</text>
          <text x="238" y="192" textAnchor="middle" style={lab}>ULTRASONIC</text>
        </symbol>
        <symbol id="pl-edge" viewBox="0 0 320 200">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <rect x="94" y="56" width="132" height="88" rx="4" />
            <path d="M114 56V38M138 56V38M162 56V38M186 56V38M210 56V38M114 144v18M138 144v18M162 144v18M186 144v18M210 144v18M94 78H76M94 100H76M94 122H76M226 78h18M226 100h18M226 122h18" opacity=".55" />
            <path d="M112 74h22M112 74v16M208 126h-22M208 126v-16" stroke="currentColor" opacity=".9" />
          </g>
          <text x="160" y="96" textAnchor="middle" style={{ ...lab, fontSize: 14, letterSpacing: '.06em' }}>YOLO11n</text>
          <text x="160" y="116" textAnchor="middle" style={lab}>INT8 · RASPBERRY PI</text>
          <text x="160" y="186" textAnchor="middle" style={lab}>75 ms PER FRAME</text>
        </symbol>
        <symbol id="pl-control" viewBox="0 0 320 200">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <rect x="150" y="48" width="110" height="104" rx="4" />
            <rect x="176" y="78" width="58" height="44" opacity=".7" />
            <path d="M40 100h86M112 90l14 10-14 10" />
            <path d="M260 76h20M260 100h20M260 124h20" opacity=".55" />
          </g>
          <text x="205" y="104" textAnchor="middle" style={{ ...lab, fontSize: 11 }}>ESP32</text>
          <text x="84" y="86" textAnchor="middle" style={lab}>UART</text>
          <text x="270" y="64" textAnchor="middle" style={lab}>MOTORS</text>
        </symbol>
        <symbol id="pl-collection" viewBox="0 0 320 200">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <path d="M50 150L246 70l24 26L74 176z" />
            <path d="M82 138l24 26M114 126l24 26M146 114l24 26M178 102l24 26M210 90l24 26" opacity=".55" />
            <circle cx="70" cy="168" r="3" fill="currentColor" /><circle cx="116" cy="148" r="3" fill="currentColor" opacity=".7" /><circle cx="168" cy="126" r="3" fill="currentColor" opacity=".5" />
            <path d="M30 186h260" opacity=".3" strokeDasharray="3 5" />
          </g>
          <text x="250" y="50" textAnchor="middle" style={lab}>INCLINED CONVEYOR</text>
        </symbol>
        <symbol id="pl-command" viewBox="0 0 320 200">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <rect x="120" y="24" width="80" height="152" rx="12" />
            <rect x="132" y="60" width="56" height="20" rx="10" opacity=".5" /><rect x="132" y="60" width="28" height="20" rx="10" fill="currentColor" opacity=".35" />
            <rect x="132" y="92" width="56" height="20" rx="10" />
            <path d="M228 60a14 14 0 0 1 28-6 11 11 0 0 1 4 22h-30a10 10 0 0 1-2-16z" opacity=".6" />
          </g>
          <text x="160" y="74" textAnchor="middle" style={lab}>MANUAL</text>
          <text x="160" y="106" textAnchor="middle" style={lab}>AUTO</text>
          <text x="246" y="96" textAnchor="middle" style={lab}>CLOUD</text>
        </symbol>
        <symbol id="pl-power" viewBox="0 0 320 200">
          <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
            <path d="M70 150l46-84h130l-46 84z" />
            <path d="M104 150l46-84M138 150l46-84M172 150l46-84M96 124h130M84 136h130M108 106h130M120 86h130" opacity=".5" />
            <circle cx="60" cy="48" r="12" /><path d="M60 22v10M60 64v10M34 48h10M76 48h10M42 30l7 7M71 59l7 7M78 30l-7 7M49 59l-7 7" opacity=".7" />
          </g>
          <text x="190" y="186" textAnchor="middle" style={lab}>SOLAR CATAMARAN HULL</text>
        </symbol>
      </defs>
    </svg>
  );
}

/* ───────────────────────── 01 AquaSweep ───────────────────────── */
function Aqua() {
  const p = projects.find((p) => p.id === 'aqua')!;
  return (
    <article id="aqua" className="proj aqua" data-tone="petrol">
      <div className="ptrack" data-track data-steps={aquaLayers.length}>
        <div className="psticky">
          <Head p={p} />
          <div className="xview" role="img" aria-label="Conceptual exploded view of the AquaSweep system: perception, edge inference, control, collection, command and power layers">
            <div className="xstage">
              {[...aquaLayers].reverse().map((l, ri) => {
                const i = aquaLayers.length - 1 - ri;
                return (
                  <div key={l.id} className="xlayer" data-i={i} style={{ ['--i' as string]: i }}>
                    <svg viewBox="0 0 320 200"><use href={'#pl-' + l.id} /></svg>
                  </div>
                );
              })}
            </div>
            <p className="xcap">Conceptual system model, not registered CAD</p>
          </div>
          <ol className="xlist">
            {aquaLayers.map((l, i) => (
              <li key={l.id} data-i={i}>
                <span>{l.n}</span>
                <div><h4>{l.title}</h4><p>{l.body}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="wrap record">
        <div className="record-copy">
          <p className="eyebrow">Prototype record</p>
          <p className="plead">Photographs and the original control interface, shown at the resolution I have. Field trials are still ahead; the paper says so too.</p>
          <p className="pnote">{p.note}</p>
          <a className="textlink" href="#research" data-cursor="Research">Read the evaluation <Arrow /></a>
        </div>
        <ul className="record-media">
          {[media.aquaApp, media.aquaFront, media.aquaRear].map((m) => (
            <li key={m.src}>
              <button type="button" onClick={() => inspect(m.src, m.alt)} data-cursor="Inspect" aria-label={'Inspect: ' + m.alt}>
                <img src={m.src} alt={m.alt} width={m.w} height={m.h} loading="lazy" decoding="async" />
              </button>
              <small>{m.alt}</small>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/* ───────────────────────── 02 FinPilot ───────────────────────── */
function Fin() {
  const p = projects.find((p) => p.id === 'fin')!;
  return (
    <article id="finpilot" className="proj fin" data-tone="gold">
      <div className="ptrack" data-track data-steps={finSteps.length}>
        <div className="psticky">
          <Head p={p} />
          <ol className="fsteps">
            {finSteps.map((s, i) => (
              <li key={s.n} data-i={i}>
                <span>{s.n}</span>
                <div><h4>{s.t}</h4><p>{s.d}</p></div>
              </li>
            ))}
            <i className="fline" aria-hidden="true" />
          </ol>
          <Shot m={media.fin} tilt={-0.2} tint={0.05} label="The public FinPilot AI application" />
          <ul className="facts">
            <li><b data-count="10">10</b><span>agent tools</span></li>
            <li><b data-count="25">25</b><span>application pages</span></li>
            <li><b data-count="6">6</b><span>API routes</span></li>
          </ul>
        </div>
      </div>
    </article>
  );
}

/* ───────────────────────── 03 Transformer ───────────────────────── */
function Grid() {
  const p = projects.find((p) => p.id === 'grid')!;
  return (
    <article id="transformer" className="proj grid" data-tone="petrol">
      <div className="ptrack" data-track data-steps={gridPipeline.length}>
        <div className="psticky">
          <Head p={p} />
          <div className="ribbon" aria-label="The six model features">
            <div className="ribbon-run" data-skew>
              {[...gridFeatures, ...gridFeatures].map((f, i) => (
                <span key={i} className={i % 2 ? 'o' : ''} aria-hidden={i >= gridFeatures.length}>{f.replace('_', ' ')}</span>
              ))}
            </div>
          </div>
          <Shot m={media.grid} tilt={0.1} tint={0.2} label="Original React interface, rendered from the repository source" />
          <ol className="gpipe">
            {gridPipeline.map((s, i) => (
              <li key={s.t} data-i={i}>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="thresholds"><b>Rule layer</b> Overheating above 60 °C warns and above 80 °C is critical · overload above 75 % and 90 % · voltage deviation above 2 V and 3 V</p>
        </div>
      </div>
    </article>
  );
}

/* ───────────────────────── 04 AtomQuest ───────────────────────── */
function Atom() {
  const p = projects.find((p) => p.id === 'atom')!;
  return (
    <article id="atomquest" className="proj atom" data-tone="ember">
      <div className="ptrack" data-track data-steps={atomRoles.length}>
        <div className="psticky">
          <Head p={p} />
          <ol className="stairs">
            {atomRoles.map((r, i) => (
              <li key={r.t} data-i={i} style={{ ['--i' as string]: i }}>
                <span>0{i + 1}</span>
                <h4>{r.t}</h4>
                <p>{r.d}</p>
              </li>
            ))}
          </ol>
          <Shot m={media.atom} tilt={0.2} tint={0.1} label="Public sign-in page; the application shows demo figures" />
          <p className="windows" aria-label="Review windows">
            <small>Review windows</small>
            {['Q1', 'Q2', 'Q3', 'Q4 / Annual'].map((q) => <span key={q}>{q}</span>)}
          </p>
        </div>
      </div>
    </article>
  );
}

function Nexus() {
  const p = projects.find((p) => p.id === 'nexus')!;
  return (
    <article id="nexus" className="proj fin" data-tone="gold">
      <div className="ptrack" data-track data-steps={nexusSteps.length}>
        <div className="psticky">
          <Head p={p} />
          <ol className="fsteps">
            {nexusSteps.map((s, i) => (
              <li key={s.n} data-i={i}><span>{s.n}</span><div><h4>{s.t}</h4><p>{s.d}</p></div></li>
            ))}
            <i className="fline" aria-hidden="true" />
          </ol>
          <Shot m={media.nexus} tilt={-0.15} label="System architecture, drawn from the NEXUS repository documentation" />
          <ul className="facts">
            <li><b data-count="7">7</b><span>task families</span></li>
            <li><b data-count="3">3</b><span>verifier levels</span></li>
            <li><b data-count="7">7</b><span>audit probes</span></li>
          </ul>
        </div>
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section id="work" className="work" data-scene>
      <Sprite />
      <div className="wrap workhead">
        <p className="eyebrow" data-split="lines">02 · Selected work</p>
        <h2 className="statement" data-split="chars">Five systems, each built end to end.</h2>
      </div>
      <Nexus />
      <Aqua />
      <Fin />
      <Grid />
      <Atom />
    </section>
  );
}
