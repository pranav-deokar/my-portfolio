import { identity } from '../data/content';

export default function Hero() {
  return (
    <section id="home" className="hero" data-scene data-tone="gold" aria-label="Opening">
      <div className="hero-sticky">
        <h1 className="sr-only">Pranav Deokar, computer engineer working on AI/ML, intelligent software and data-driven systems</h1>
        <p className="sr-only">Portrait of Pranav Deokar</p>

        {/* Shown only when WebGL is unavailable. With WebGL the title and portrait are drawn by the stage. */}
        <div className="hero-fallback" aria-hidden="true">
          <span>Pranav<br />Deokar</span>
          <img src="/media/portrait-cutout.webp" alt="" width={615} height={1273} />
        </div>

        <div className="hero-copy hero-left">
          <p className="eyebrow">{identity.role}</p>
          <p className="hero-line">
            I build intelligent software and data-driven systems, from vision on a boat to agents that reason over your own documents.
          </p>
        </div>

        <div className="hero-copy hero-right">
          <p className="eyebrow">Final-year · B.Tech</p>
          <p className="hero-meta">Computer Engineering, AI/ML Honours<br />Sanjivani College of Engineering<br />Kopargaon, India</p>
          <a className="hero-link" href="#work" data-cursor="Work">See the work <span aria-hidden="true">↓</span></a>
        </div>

        <p className="hero-scroll" aria-hidden="true"><i /> Scroll</p>
      </div>
    </section>
  );
}
