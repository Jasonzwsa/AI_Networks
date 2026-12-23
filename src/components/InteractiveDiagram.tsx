import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  MousePointerClick,
  Sparkles,
} from 'lucide-react';
import type { DiagramData } from '../types';

interface InteractiveDiagramProps {
  diagram: DiagramData;
  defaultAnimated?: boolean;
  showChapterLink?: boolean;
  compact?: boolean;
}

/**
 * Animation-ready diagram wrapper.
 * Supports live SVG signal-flow animation, speed control, interactive node highlighting,
 * zoom controls, and fullscreen lightbox mode — and exposes diagram.id so bespoke
 * step-by-step interactive simulators can be registered per diagram in future iterations.
 */
export function InteractiveDiagram({
  diagram,
  defaultAnimated = false,
  showChapterLink = false,
  compact = false,
}: InteractiveDiagramProps) {
  const [animated, setAnimated] = useState(defaultAnimated);
  const [speed, setSpeed] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [inspectMode, setInspectMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setAnimated(defaultAnimated);
  }, [defaultAnimated]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(2))));
      else if (e.key === '-') setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))));
      else if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const animStyle = {
    '--anim-dur': `${(1.4 / speed).toFixed(2)}s`,
  } as CSSProperties;

  const renderControls = (isModal = false) => (
    <div className="diagram-controls">
      <button
        type="button"
        className={`btn btn-sm${animated ? ' btn-primary' : ''}`}
        onClick={() => setAnimated((a) => !a)}
        title="Toggle live packet/signal flow animation"
      >
        {animated ? <Pause size={13} /> : <Play size={13} />}
        <span>{animated ? 'Pause Flow' : 'Animate Flow'}</span>
      </button>

      {animated && (
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1))}
          title="Cycle animation speed"
        >
          <Sparkles size={13} />
          <span>{speed}×</span>
        </button>
      )}

      {!compact && (
        <button
          type="button"
          className={`btn btn-sm${inspectMode ? ' btn-good' : ''}`}
          onClick={() => setInspectMode((v) => !v)}
          title="Highlight diagram elements on hover"
        >
          <MousePointerClick size={13} />
          <span>Inspect</span>
        </button>
      )}

      <button
        type="button"
        className="btn btn-sm"
        onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <ZoomOut size={13} />
      </button>

      <button
        type="button"
        className="btn btn-sm"
        onClick={() => setZoom(1)}
        title="Reset zoom"
        style={{ minWidth: 48 }}
      >
        {Math.round(zoom * 100)}%
      </button>

      <button
        type="button"
        className="btn btn-sm"
        onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <ZoomIn size={13} />
      </button>

      {zoom !== 1 && (
        <button type="button" className="btn btn-sm" onClick={() => setZoom(1)} aria-label="Reset zoom">
          <RotateCcw size={13} />
        </button>
      )}

      {isModal ? (
        <button type="button" className="btn btn-sm" onClick={() => setFullscreen(false)} aria-label="Close fullscreen">
          <X size={14} />
          <span>Close</span>
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setFullscreen(true)}
          aria-label="Open diagram fullscreen"
          title="Fullscreen studio"
        >
          <Maximize2 size={13} />
        </button>
      )}
    </div>
  );

  const stageClass = `diagram-stage${animated ? ' diagram-animated' : ''}${inspectMode ? ' diagram-inspect' : ''}`;

  return (
    <>
      <figure className="diagram-card" data-diagram-id={diagram.id}>
        <div className="diagram-toolbar">
          <div className="diagram-title-wrap">
            <span>{diagram.title}</span>
          </div>
          {renderControls(false)}
        </div>

        <div className={stageClass} style={animStyle}>
          <div
            className="diagram-stage-inner"
            style={{
              transform: `scale(${zoom})`,
              width: zoom > 1 ? `${zoom * 100}%` : '100%',
            }}
            dangerouslySetInnerHTML={{ __html: diagram.svg }}
          />
        </div>

        {(diagram.caption || showChapterLink) && (
          <figcaption className="diagram-caption">
            <span>{diagram.caption}</span>
            {showChapterLink && (
              <Link
                to={`/chapter/${diagram.chapterSlug}`}
                className="btn btn-sm"
                style={{ flexShrink: 0 }}
              >
                Open Chapter →
              </Link>
            )}
          </figcaption>
        )}
      </figure>

      {fullscreen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={diagram.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullscreen(false);
          }}
        >
          <div className="modal-panel">
            <div className="diagram-toolbar">
              <div className="diagram-title-wrap">
                <span>{diagram.title}</span>
                <span className="badge">
                  {diagram.nodeCount} nodes · {diagram.edgeCount} paths
                </span>
              </div>
              {renderControls(true)}
            </div>
            <div className={stageClass} style={{ ...animStyle, flex: 1, padding: 24 }}>
              <div
                className="diagram-stage-inner"
                style={{ transform: `scale(${zoom})` }}
                dangerouslySetInnerHTML={{ __html: diagram.svg }}
              />
            </div>
            {diagram.caption && (
              <div className="diagram-caption">
                <span>{diagram.caption}</span>
                <span style={{ fontSize: 12 }}>Keys: + / − zoom · 0 reset · Esc close</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
