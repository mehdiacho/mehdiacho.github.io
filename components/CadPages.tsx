import React, { useEffect, useRef, useState } from 'react';
import { useCadEntries, type CadEntry } from '../lib/prints';
import InlineModel from './InlineModel';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

/** The model if there is one, else the render, else a note that it is a drawing so far. */
export function CadVisual({
  entry,
  priority = false,
  mode = 'click',
}: {
  entry: CadEntry;
  priority?: boolean;
  mode?: 'click' | 'auto';
}) {
  if (entry.model) {
    return <InlineModel priority={priority} src={entry.model} poster={entry.poster} alt={entry.alt} mode={mode} />;
  }
  return (
    <div className="inline-model">
      <div className={`model-stage${entry.poster ? '' : ' drawing-only'}`}>
        {entry.poster ? (
          <img src={entry.poster} alt={entry.alt} width="900" height="675" loading={priority ? 'eager' : 'lazy'} />
        ) : (
          <p>No 3D model yet. This one is a drawing so far.</p>
        )}
      </div>
      <div className="model-tools">
        <span>Drawing &amp; measurement sheet</span>
      </div>
    </div>
  );
}

/** Where a card links: its page, or its GitHub folder if it was added upstream after this build. */
export const entryHref = (e: CadEntry) => (e.hasPage ? `/models/${e.slug}/` : e.source);
export const entryLinkText = (e: CadEntry) =>
  !e.hasPage ? 'Drawings on GitHub ↗' : e.story ? 'The story and blueprint →' : 'The model and drawings →';

export default function CadPages({ path }: { path: string }) {
  const entries = useCadEntries();
  const entryIndex = entries.findIndex((e) => e.hasPage && path === `/models/${e.slug}/`);
  const entry = entryIndex >= 0 ? entries[entryIndex] : undefined;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader path={path} />

      <main data-theme="brut" className="cad-page flex-1">
        <div className="bleed pb-24 pt-14">
          <div className="cad-page-head">
            <p className="label text-accent">
              {entry ? 'Model Notebook / Workbench Object' : 'Model Notebook / Parametric CAD'}
            </p>
            <h1 className="h-section mt-5 text-ink">
              {entry?.title ?? 'The model notebook'}
              <i className="room-stop">.</i>
            </h1>
            <p className="cad-intro">
              {entry
                ? (entry.story?.intro ?? entry.description)
                : 'Most of these started with something of mine that needed fixing. These pages keep the model next to the drawing, with notes on why I made it.'}
            </p>
          </div>

          {entry ? (
            <CadEntryPage entry={entry} entries={entries} entryIndex={entryIndex} />
          ) : (
            <div className="cad-index">
              {entries.map((e) => (
                <article key={e.id} className="cad-card">
                  <div className="cad-card-canvas">
                    <CadVisual entry={e} mode="click" />
                  </div>
                  <div className="cad-card-body">
                    <h2>{e.title}</h2>
                    <p>{e.story?.intro ?? e.description}</p>
                    <a className="cad-story-link" href={entryHref(e)}>
                      {entryLinkText(e)}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}

          <section className="cad-request">
            <p className="label text-accent">Custom CAD</p>
            <h2>Have something similar?</h2>
            <p>
              I model things for myself, and I’m open to looking at requests. Send me what you
              have in mind; I’ll let you know whether it’s something I can take on.
            </p>
            <a href="mailto:mehdiacho@gmail.com">Write to me →</a>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function BlueprintEmbed({ src, title }: { src: string; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const roRef = useRef<ResizeObserver | null>(null);
  const rafRef = useRef<number>(0);
  const lastHeightRef = useRef<number>(760);
  const [height, setHeight] = useState(760);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      roRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setExpanded(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const syncHeight = () => {
    const iframe = frameRef.current;
    if (!iframe) return;
    try {
      const doc = iframe.contentDocument;
      if (!doc) return;
      // Remove default body margin and 100% height lock so content sizes cleanly with zero dead buffer.
      doc.documentElement.style.height = 'auto';
      doc.body.style.height = 'auto';
      doc.body.style.margin = '0';
      const wrap = doc.querySelector<HTMLElement>('.wrap') ?? doc.body;
      const update = () => {
        const measured = Math.ceil(wrap.scrollHeight) + 12;
        if (measured > 300 && Math.abs(measured - lastHeightRef.current) > 4) {
          lastHeightRef.current = measured;
          setHeight(measured);
        }
      };
      update();

      roRef.current?.disconnect();
      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(update);
      });
      ro.observe(wrap);
      roRef.current = ro;
    } catch {
      /* fallback to default height if cross-origin */
    }
  };

  return (
    <>
      <div className="blueprint-embed-shell">
        <div className="blueprint-embed-bar">
          <span className="label text-accent">Interactive Blueprint</span>
          <div className="blueprint-embed-actions">
            <button type="button" onClick={() => setExpanded(true)}>
              Expand full screen
            </button>
            <a href={src} target="_blank" rel="noopener noreferrer">
              Open in new tab ↗
            </a>
          </div>
        </div>
        <iframe
          ref={frameRef}
          className="blueprint-frame"
          style={{ height: `${height}px` }}
          title={title}
          src={src}
          sandbox="allow-scripts allow-same-origin"
          scrolling="no"
          onLoad={syncHeight}
        />
      </div>

      {expanded && (
        <div className="blueprint-lightbox" role="dialog" aria-modal="true" aria-label={title}>
          <div className="blueprint-lightbox-bar">
            <span className="label">{title}</span>
            <button type="button" onClick={() => setExpanded(false)} aria-label="Close full-screen blueprint">
              × Close
            </button>
          </div>
          <iframe
            className="blueprint-lightbox-frame"
            title={`${title} (full screen)`}
            src={src}
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      )}
    </>
  );
}

function CadEntryPage({
  entry,
  entries,
  entryIndex,
}: {
  entry: CadEntry;
  entries: CadEntry[];
  entryIndex: number;
}) {
  const [view, setView] = useState<'model' | 'blueprint'>('model');
  const showBlueprint = !!entry.blueprint && (view === 'blueprint' || !entry.model);

  const prevEntry = entryIndex > 0 ? entries[entryIndex - 1] : null;
  const nextEntry = entryIndex >= 0 && entryIndex < entries.length - 1 ? entries[entryIndex + 1] : null;

  return (
    <div className="cad-detail">
      {entry.model && entry.blueprint && (
        <div className="cad-tabs" role="group" aria-label="Choose a view">
          <button type="button" aria-pressed={view === 'model'} onClick={() => setView('model')}>
            3D model
          </button>
          <button type="button" aria-pressed={view === 'blueprint'} onClick={() => setView('blueprint')}>
            Interactive blueprint
          </button>
        </div>
      )}

      <div className="cad-viewer-shell">
        {showBlueprint ? (
          <BlueprintEmbed
            src={entry.blueprint!}
            title={`${entry.title} — interactive measurement blueprint`}
          />
        ) : (
          <CadVisual entry={entry} priority mode="auto" />
        )}
      </div>

      <div className="cad-links">
        {entry.blueprint && (
          <a href={entry.blueprint} target="_blank" rel="noopener noreferrer">
            Open blueprint in its own tab ↗
          </a>
        )}
        {entry.model && (
          <a href={entry.model} download>
            Download model (.glb)
          </a>
        )}
        <a href={entry.source} target="_blank" rel="noopener noreferrer">
          {entry.blueprint ? 'Source files on GitHub ↗' : 'Drawings and source files on GitHub ↗'}
        </a>
      </div>

      {entry.story && (
        <div className="cad-story">
          {entry.story.sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      )}

      <nav className="cad-pagination" aria-label="More models">
        <p className="label text-accent">More models</p>
        <div className="cad-pagination-row">
          {prevEntry ? (
            <a href={entryHref(prevEntry)} className="cad-page-link">
              <span className="label">← Previous model</span>
              <strong>{prevEntry.title}</strong>
            </a>
          ) : (
            <a href="/models/" className="cad-page-link">
              <span className="label">← Index</span>
              <strong>All models</strong>
            </a>
          )}

          {nextEntry ? (
            <a href={entryHref(nextEntry)} className="cad-page-link cad-page-link-next">
              <span className="label">Next model →</span>
              <strong>{nextEntry.title}</strong>
            </a>
          ) : (
            <a href="/models/" className="cad-page-link cad-page-link-next">
              <span className="label">Index →</span>
              <strong>All models</strong>
            </a>
          )}
        </div>
      </nav>
    </div>
  );
}
