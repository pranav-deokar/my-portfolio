import { stack } from '../data/content';

export default function Stack() {
  return (
    <section id="stack" className="stack" data-scene data-tone="petrol">
      <div className="wrap">
        <p className="eyebrow" data-split="lines">05 · Technical stack</p>
        <h2 className="statement" data-split="chars">Tools chosen for the job.</h2>
        <ul className="srows">
          {stack.map((g) => (
            <li key={g.group} className="srow" data-skew>
              <h3>{g.group}</h3>
              <p>{g.items.map((it, i) => (<span key={it}>{it}{i < g.items.length - 1 && <i aria-hidden="true"> / </i>}</span>))}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
