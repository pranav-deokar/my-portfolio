import { timeline } from '../data/content';

export default function Journey() {
  return (
    <section id="journey" className="journey" data-tone="ink">
      <div className="wrap jhead">
        <p className="eyebrow" data-split="lines">04 · Journey</p>
        <h2 className="statement" data-split="chars">Learning by building.</h2>
      </div>
      <div className="jtrack" data-track data-steps={timeline.length}>
        <div className="jsticky">
          <div className="jwhen" aria-hidden="true">
            {timeline.map((t, i) => (
              <p key={t.title} data-i={i}>{t.when}</p>
            ))}
          </div>
          <div className="jline" aria-hidden="true"><i /></div>
          <ol className="jlist">
            {timeline.map((t, i) => (
              <li key={t.title} data-i={i}>
                <small>{String(i + 1).padStart(2, '0')} · {t.type}</small>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
                <strong>{t.fact}</strong>
                <em className="jdate">{t.when}</em>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
