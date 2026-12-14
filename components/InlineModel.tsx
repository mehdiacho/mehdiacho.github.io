import React, { useEffect, useId, useRef, useState } from 'react';
import type { createCadViewer } from '../lib/cad-viewer';
type Viewer = Awaited<ReturnType<typeof createCadViewer>>;

/**
 * Interactive 3D GLB viewer with safe WebGL lifecycle management.
 *
 * - `mode="click"` (default on index grids): shows the static fallback still
 *   and initializes WebGL on demand so we never spin up 4 simultaneous WebGL
 *   contexts. Activating one viewer cleanly disposes any other active viewer.
 * - `mode="auto"` (on single model detail pages): initializes automatically
 *   when mounted, falling back cleanly to the static poster if WebGL fails.
 */
export default function InlineModel({
  src,
  poster,
  alt,
  priority = false,
  mode = 'click',
}: {
  src: string;
  poster?: string;
  alt: string;
  priority?: boolean;
  mode?: 'click' | 'auto';
}) {
  const viewerId = useId();
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [active, setActive] = useState(mode === 'auto');
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // On multi-card grids, keep at most one WebGL context live at a time.
  useEffect(() => {
    if (mode !== 'click') return;
    const onActivate = (e: Event) => {
      const otherId = (e as CustomEvent<string>).detail;
      if (otherId !== viewerId && active) {
        viewer.current?.dispose();
        viewer.current = null;
        setActive(false);
        setLoaded(false);
        setFailed(false);
      }
    };
    window.addEventListener('cad:activate', onActivate);
    return () => window.removeEventListener('cad:activate', onActivate);
  }, [mode, viewerId, active]);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    setLoaded(false);
    setFailed(false);

    const fail = () => {
      if (controller.signal.aborted) return;
      viewer.current?.dispose();
      viewer.current = null;
      setFailed(true);
      setLoaded(false);
    };

    const start = async () => {
      try {
        const { createCadViewer } = await import('../lib/cad-viewer');
        if (controller.signal.aborted || !host.current) return;
        const instance = await createCadViewer(host.current, src, alt, controller.signal, fail);
        if (controller.signal.aborted) { instance.dispose(); return; }
        viewer.current = instance;
        setLoaded(true);
      } catch {
        fail();
      }
    };

    void start();
    return () => {
      controller.abort();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [active, src, alt, attempt]);

  const activate = () => {
    window.dispatchEvent(new CustomEvent('cad:activate', { detail: viewerId }));
    setFailed(false);
    setActive(true);
    setAttempt((a) => a + 1);
  };

  return (
    <div className="inline-model">
      <div className="model-stage">
        {!loaded && poster && (
          <img
            src={poster}
            alt={alt}
            width="900"
            height="675"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
          />
        )}
        {!loaded && !poster && (
          <div className="model-stage-placeholder">
            <span>{active && !failed ? 'Loading 3D model…' : 'Interactive 3D model'}</span>
          </div>
        )}
        <div ref={host} className="model-canvas" />
      </div>
      <div className="model-tools">
        <span>
          {failed
            ? `3D view unavailable here.${poster ? ' Showing static render.' : ''}`
            : loaded
              ? 'Drag / arrow keys to rotate · right-drag to pan'
              : active
                ? 'Loading interactive 3D…'
                : 'Static render · interactive 3D available'}
        </span>
        <div className="model-buttons">
          {!active ? (
            <button type="button" onClick={activate}>Load 3D view</button>
          ) : failed ? (
            <button type="button" onClick={activate}>Retry 3D view</button>
          ) : (
            <>
              <button type="button" aria-label="Zoom out" disabled={!loaded} onClick={() => viewer.current?.zoom(1.15)}>−</button>
              <button type="button" aria-label="Zoom in" disabled={!loaded} onClick={() => viewer.current?.zoom(1 / 1.15)}>+</button>
              <button type="button" onClick={() => viewer.current?.reset()} disabled={!loaded}>Reset view</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
