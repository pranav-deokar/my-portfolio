import { identity, projects, timeline, stack, capabilities, metrics, deck } from './data/content';

/** The whole portfolio as plain text, for search engines and screen readers. The room above is the visual version. */
export default function Seo() {
  return (
    <div className="sr-only">
      <h1>{identity.name}, {identity.role}</h1>
      <p>{identity.line}. Open to AI/ML, data science, analytics engineering and AI-native software engineering roles.</p>
      <h2>What I build</h2>
      <ul>{capabilities.map((c) => <li key={c.n}>{c.title}: {c.text} ({c.tags})</li>)}</ul>
      <h2>Projects</h2>
      <ul>{projects.map((p) => <li key={p.id}>{p.title}, {p.kind}. {p.lead} {p.note} Built with {p.stack.join(', ')}.</li>)}</ul>
      <h2>Research</h2>
      <p>Accepted at ICIP 2027 (oral presentation, VIT Pune, 25–27 February 2027, Sensors and IoT track), not yet published. Reported evaluation figures: {metrics.map((m) => `${m.k} ${m.v}`).join(', ')}.</p>
      <h2>Journey</h2>
      <ul>{timeline.map((t) => <li key={t.title}>{t.when}: {t.title}. {t.body} {t.fact}</li>)}</ul>
      <h2>Card box: rights, recognition and more</h2>
      <ul>{deck.map((c) => <li key={c.id}>{c.title}: {c.text}</li>)}</ul>
      <h2>Stack</h2>
      <ul>{stack.map((g) => <li key={g.group}>{g.group}: {g.items.join(', ')}</li>)}</ul>
      <h2>Contact</h2>
      <p><a href={'mailto:' + identity.email}>{identity.email}</a> · <a href={identity.github}>GitHub</a> · <a href={identity.linkedin}>LinkedIn</a></p>
    </div>
  );
}
