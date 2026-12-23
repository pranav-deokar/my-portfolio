import { capabilities } from '../data/content';

export default function Capabilities() {
  return (
    <section id="capabilities" className="caps" data-scene data-tone="ink">
      <div className="wrap">
        <p className="eyebrow" data-split="lines">01 · What I build</p>
        <h2 className="statement" data-split="chars">
          Systems that perceive, reason and act.
        </h2>
        <p className="lede" data-split="lines">
          I like the part of engineering where a model has to leave the notebook: it runs on a Raspberry Pi, answers over a user’s own data, or stops a pipeline before bad records get through.
        </p>

        <ol className="caplist">
          {capabilities.map((c) => (
            <li key={c.n} className="cap" data-scene data-cursor="">
              <span className="cap-n">{c.n}</span>
              <h3 className="cap-t">{c.title}</h3>
              <p className="cap-d">{c.text}</p>
              <p className="cap-tags">{c.tags}</p>
              <p className="cap-proof"><small>Applied in</small> {c.proof}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
