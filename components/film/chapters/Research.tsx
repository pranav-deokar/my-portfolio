import { metrics } from '../data/content';

export default function Research() {
  return (
    <section id="research" className="research" data-scene data-tone="gold">
      <div className="wrap">
        <p className="eyebrow" data-split="lines">03 · Research and evaluation</p>
        <h2 className="statement" data-split="chars">Intelligence, measured.</h2>

        <div className="paper">
          <p className="tag">Accepted · ICIP 2027 · oral presentation</p>
          <h3 data-split="lines">Detection-to-Retrieval Analysis and Domain Adaptation for Floating-Waste Collection</h3>
          <p>VIT Pune, 25–27 February 2027, Sensors and IoT track. A lightweight model evaluation, and an honest look at the gap between detecting an object and retrieving it.</p>
        </div>

        <div className="readouts">
          {metrics.map((m) => (
            <div key={m.k} className="readout" data-scene style={{ ['--v' as string]: m.v }}>
              <p className="rname">{m.k}</p>
              <p className="rnum"><span data-count={m.v} data-decimals={Number.isInteger(m.v) ? 0 : 2}>{m.v}</span><small>%</small></p>
              <div className="rbar" aria-hidden="true"><i /></div>
              <p className="rnote">{m.note}</p>
            </div>
          ))}
        </div>

        <div className="speed">
          <p><b data-count="75">75</b><small>ms</small><span>inference latency per frame</span></p>
          <p><b data-count="13.33" data-decimals="2">13.33</b><small>fps</small><span>frames per second at that latency</span></p>
        </div>

        <p className="fineprint">These are reported model-evaluation figures. They are not a measured autonomous retrieval success rate, and the paper is accepted but not yet published.</p>
      </div>
    </section>
  );
}
