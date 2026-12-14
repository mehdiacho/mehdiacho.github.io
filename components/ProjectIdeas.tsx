import React, { useState } from 'react';

const ideas = [
  { name: 'Graph detective', field: 'GNNs / explainability', premise: 'Change one connection. Watch a prediction change.', demo: 'An interactive graph where you can remove edges, inspect the neighborhood a model used, and compare its explanation with the actual change in prediction.', question: 'Do the highlighted edges really matter, or just look convincing?', measure: 'Compare a GNN with simple structural features. Evaluate explanation fidelity and sensitivity across held-out graphs.' },
  { name: 'The imperfect image lab', field: 'Computer vision / image processing', premise: 'How much damage can an image take?', demo: 'Add blur, noise, compression and bad lighting to an image, then compare classical restoration with a small learned model using a before/after slider.', question: 'When does a sharper-looking result invent detail?', measure: 'Compare quality metrics, latency and downstream recognition. Hold out source images before generating corruptions.' },
  { name: 'Air instruments', field: 'Hand tracking / creative ML', premise: 'A little music, made out of movement.', demo: 'Play a browser instrument with hand gestures. See the landmarks and confidence, or switch to keyboard controls. Camera processing stays on the device.', question: 'Can a simple gesture rule beat a learned classifier under poor lighting?', measure: 'Measure false triggers, end-to-end latency and performance across backgrounds. Include a camera-free way to play.' },
  { name: 'Learning to route', field: 'GNNs / combinatorial optimisation', premise: 'Can a network learn a routing puzzle?', demo: 'Train a small graph network on weighted grid puzzles with required waypoints, then race it against the exact solver on boards it has never seen. Watch both choose their next link.', question: 'How close does a learned policy get to the true shortest route, and where does it give up?', measure: 'Every board has a known optimum, so the gap is exact: how often it finds the best route, the average extra cost, and how both change on boards larger than it trained on.' },
  { name: 'Small enough for a phone', field: 'Deep learning / efficiency', premise: 'How much model do you actually need?', demo: 'An image classifier that runs in the browser at several sizes, with pruning and quantisation settings to try. Watch accuracy, file size and speed move together.', question: 'Where does shrinking a model stop being free?', measure: 'Accuracy, model size and latency on a held-out set, measured on a real mid-range phone rather than a laptop.' },
  { name: 'Leaf check', field: 'Computer vision / plants', premise: 'A photo of a leaf, and an honest answer.', demo: 'Point a phone at a leaf and get a likely condition with a confidence score, plus a clear “not sure” when the photo looks unlike anything it was trained on.', question: 'Do models trained on tidy lab photos hold up in a real garden?', measure: 'Train on a public leaf dataset, then test on new photos taken in ordinary light. Report how much accuracy drops, and how often the model knows to abstain.' },
  { name: 'Find that moment', field: 'Multimodal search / video', premise: 'Search a clip by what happens in it.', demo: 'Index a small, openly licensed video collection by frames and captions, then jump to matching moments from a text query.', question: 'Does adding temporal context improve on matching one frame?', measure: 'Compare text-only and image/text retrieval using recall@k, timestamp error and a published set of queries.' },
];

export default function ProjectIdeas() {
  const [selected, setSelected] = useState(0);
  const idea = ideas[selected];

  return (
    <div className="idea-lab">
      <div className="idea-lab-heading">
        <p className="label">Sketchbook / Proposed experiments</p>
        <h3>What I could build next.</h3>
        <p>
          Ideas to explore, not completed projects. Each starts with something you can try
          and a question worth measuring.
        </p>
      </div>

      <div className="idea-browser">
        <div className="idea-choices" role="tablist" aria-label="Proposed project ideas">
          {ideas.map((item, i) => (
            <button
              key={item.name}
              type="button"
              id={`idea-tab-${i}`}
              role="tab"
              aria-selected={selected === i}
              aria-controls={`idea-panel-${i}`}
              tabIndex={selected === i ? 0 : -1}
              onClick={() => setSelected(i)}
              onKeyDown={(event) => {
                let next = i;
                if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (i + 1) % ideas.length;
                else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (i + ideas.length - 1) % ideas.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = ideas.length - 1;
                else return;
                event.preventDefault();
                setSelected(next);
                document.getElementById(`idea-tab-${next}`)?.focus();
              }}
            >
              <span>0{i + 1}</span>
              <span>
                {item.name}
                <small>{item.field}</small>
              </span>
              <span className="idea-tab-arrow" aria-hidden="true">→</span>
            </button>
          ))}
        </div>

        <div className="idea-detail-col">
          <article
            id={`idea-panel-${selected}`}
            role="tabpanel"
            aria-labelledby={`idea-tab-${selected}`}
            tabIndex={0}
          >
            <p className="label text-accent">Idea 0{selected + 1} / not built</p>
            <h4>{idea.premise}</h4>
            <p>{idea.demo}</p>
            <dl>
              <dt>The research question</dt>
              <dd>{idea.question}</dd>
              <dt>What would count as evidence</dt>
              <dd>{idea.measure}</dd>
            </dl>
          </article>
        </div>
      </div>
    </div>
  );
}
