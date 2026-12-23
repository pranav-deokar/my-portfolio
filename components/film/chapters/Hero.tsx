import { identity } from '../data/content';

export default function Hero() {
  return (
    <section id="home" className="hero" data-scene data-tone="petrol" aria-label="Opening">
      <div className="hero-sticky">
        <div className="hero-text">
          <h1 className="hero-name">
            <span>Pranav</span>
            <span>Deokar</span>
          </h1>
          <p className="hero-line">
            {identity.role}. I build intelligent software and data-driven systems, from vision on a boat to agents that reason over your own documents.
          </p>
          <div className="hero-row">
            <a className="hero-link" href="#work" data-cursor="Work">See the work <span aria-hidden="true">↓</span></a>
            <a className="hero-link quiet" href="#contact" data-cursor="Contact">Get in touch</a>
          </div>
        </div>
        <figure className="hero-photo">
          <img src="/profile.jpeg" alt="Portrait of Pranav Deokar" width={1200} height={1600} />
          <figcaption><span>B.Tech · Computer Engineering</span><span>Kopargaon, IN</span></figcaption>
        </figure>
      </div>
    </section>
  );
}
