import React, { useState } from 'react';
import Skills from './Skills';
import Timeline from './Timeline';

const facts = [
  ['Based in', 'Gaborone, Botswana'],
  ['Studying', 'MSc Computer Science, BIUST'],
  ['Researching', 'Graph networks on EEG'],
  ['Open to', 'Software and machine learning roles & collaborations'],
];

export default function Background() {
  const [toolsOpen, setToolsOpen] = useState(false);

  return (
    <>
      <div className="background-story">
        <div className="background-side">
          <p className="label text-accent">The person behind the tabs</p>
          <h3>It usually starts with an idea.</h3>
          <dl className="background-facts">
            {facts.map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="background-body">
          <p>
            I build full-stack tools and study how graph neural networks decode brain signals.
            Reading research papers showed me how many open questions sit between theory and
            working software—and building is how I test them.
          </p>
          <p>
            Ideas can grow into something big, a useful small tool, or nothing at all; the only
            way to find out is to start them and ship. Off the clock, I’m usually modeling
            replacement parts in CAD, playing Cyberpunk 2077, or reading manhwa.
          </p>
        </div>
      </div>

      <h3 className="label text-accent mb-5">How I got here</h3>
      <Timeline />

      <div className="background-toolkit" data-open={toolsOpen}>
        <button
          type="button"
          className="background-toolkit-trigger"
          aria-expanded={toolsOpen}
          aria-controls="toolkit-panel"
          onClick={() => setToolsOpen((open) => !open)}
        >
          <span>Tools I reach for</span>
          <span className="toolkit-toggle-icon" aria-hidden="true">
            {toolsOpen ? '−' : '＋'}
          </span>
        </button>
        <div id="toolkit-panel" className="background-toolkit-panel" aria-hidden={!toolsOpen}>
          <div className="background-toolkit-inner">
            <Skills />
          </div>
        </div>
      </div>
    </>
  );
}
