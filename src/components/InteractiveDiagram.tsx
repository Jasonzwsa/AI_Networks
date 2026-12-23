import { useEffect, useMemo, useState, type CSSProperties } from 'react';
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
  Activity,
} from 'lucide-react';
import type { DiagramData } from '../types';
import { getDiagramSimulator } from './DiagramSimulators';

interface InteractiveDiagramProps {
  diagram: DiagramData;
  defaultAnimated?: boolean;
  showChapterLink?: boolean;
  compact?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Enhances any static SVG architecture diagram with live glowing packet particles
 * traveling along its <line> and <path> edges using native SVG <animateMotion>.
 */
function enhanceSvgWithPackets(rawSvg: string, animated: boolean, speed: number): string {
  if (!animated) return rawSvg;

  type Edge = { path: string; kind: 'hl' | 'ln' | 'lm'; priority: number };
  const edges: Edge[] = [];

  // Extract <line> elements with edge classes (skipping pure layout divider lines)
  const vbWidth = Number(rawSvg.match(/viewBox="\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)/)?.[1] || 800);
  for (const m of rawSvg.matchAll(/<line\b([^>]*)\/>/g)) {
    const attrs = m[1];
    const cls = attrs.match(/class="([^"]+)"/)?.[1] || '';
    const x1 = attrs.match(/x1="([^"]+)"/)?.[1];
    const y1 = attrs.match(/y1="([^"]+)"/)?.[1];
    const x2 = attrs.match(/x2="([^"]+)"/)?.[1];
    const y2 = attrs.match(/y2="([^"]+)"/)?.[1];
    if (!x1 || !y1 || !x2 || !y2) continue;
    const dx = Math.abs(Number(x2) - Number(x1));
    const dy = Math.abs(Number(y2) - Number(y1));
    const len = Math.hypot(dx, dy);
    if (len < 18) continue;

    // Skip long unarrowed horizontal/vertical dashed/dotted structural separator lines (e.g. Ch 27 divider)
    const hasArrow = /marker-(end|start)=/.test(attrs);
    const isDivider = !hasArrow && /\blm\b/.test(cls) && /\b(dash|dot)\b/.test(cls) && (dy < 2 && dx > vbWidth * 0.55);
    if (isDivider) continue;

    if (/\bhl\b/.test(cls)) {
      edges.push({ path: `M ${x1} ${y1} L ${x2} ${y2}`, kind: 'hl', priority: 1 });
    } else if (/\bln\b/.test(cls)) {
      edges.push({ path: `M ${x1} ${y1} L ${x2} ${y2}`, kind: 'ln', priority: 2 });
    } else if (/\blm\b/.test(cls)) {
      edges.push({ path: `M ${x1} ${y1} L ${x2} ${y2}`, kind: 'lm', priority: 3 });
    }
  }

  // Extract <path> elements with edge classes (skip tiny arrow markers inside <defs>)
  const svgNoDefs = rawSvg.replace(/<defs>[\s\S]*?<\/defs>/g, '');
  for (const m of svgNoDefs.matchAll(/<path\b([^>]*)\/>/g)) {
    const attrs = m[1];
    const cls = attrs.match(/class="([^"]+)"/)?.[1] || '';
    const d = attrs.match(/d="([^"]+)"/)?.[1];
    if (!d || d.length < 6) continue;
    if (/\bhl\b/.test(cls)) {
      edges.push({ path: d, kind: 'hl', priority: 1 });
    } else if (/\bln\b/.test(cls)) {
      edges.push({ path: d, kind: 'ln', priority: 2 });
    } else if (/\blm\b/.test(cls)) {
      edges.push({ path: d, kind: 'lm', priority: 3 });
    }
  }

  if (edges.length === 0) return rawSvg;

  // Prioritise highlighted and primary edges, cap to 18 simultaneous packets for visual clarity
  edges.sort((a, b) => a.priority - b.priority);
  const selected = edges.slice(0, 18);

  const particles = selected
    .map((e, i) => {
      const baseDur = e.kind === 'hl' ? 1.5 : e.kind === 'ln' ? 1.9 : 2.5;
      const dur = (baseDur / speed).toFixed(2);
      const begin = ((i * 0.27) % baseDur).toFixed(2);
      const r = e.kind === 'hl' ? 4.2 : e.kind === 'ln' ? 3.4 : 2.7;
      return `<circle r="${r}" class="dg-packet dg-packet-${e.kind}"><animateMotion dur="${dur}s" begin="-${begin}s" repeatCount="indefinite" path="${e.path}"/></circle>`;
    })
    .join('');

  return rawSvg.replace(/<\/svg>\s*$/, `<g class="dg-packet-layer" aria-hidden="true">${particles}</g></svg>`);
}

export function InteractiveDiagram({
  diagram,
  defaultAnimated = true,
  showChapterLink = false,
  compact = false,
}: InteractiveDiagramProps) {
  const Simulator = getDiagramSimulator(diagram.id);
  const [viewMode, setViewMode] = useState<'sim' | 'svg'>(() => (Simulator ? 'sim' : 'svg'));
  const [animated, setAnimated] = useState(() => defaultAnimated && !prefersReducedMotion());
  const [speed, setSpeed] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [inspectMode, setInspectMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setAnimated(defaultAnimated && !prefersReducedMotion());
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

  const enhancedSvg = useMemo(
    () => enhanceSvgWithPackets(diagram.svg, animated, speed),
    [diagram.svg, animated, speed],
  );

  const animStyle = {
    '--anim-dur': `${(1.4 / speed).toFixed(2)}s`,
  } as CSSProperties;

  const isSimActive = Boolean(Simulator && viewMode === 'sim');

  const renderControls = (isModal = false) => (
    <div className="diagram-controls">
      {Simulator && (
        <div className="mode-tabs" role="tablist" aria-label="Diagram view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'sim'}
            className={`mode-tab${viewMode === 'sim' ? ' active' : ''}`}
            onClick={() => setViewMode('sim')}
          >
            Interactive Sim
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'svg'}
            className={`mode-tab${viewMode === 'svg' ? ' active' : ''}`}
            onClick={() => setViewMode('svg')}
          >
            Vector Diagram
          </button>
        </div>
      )}

      <button
        type="button"
        className={`btn btn-sm${animated ? ' btn-primary' : ''}`}
        onClick={() => setAnimated((a) => !a)}
        title="Toggle live animation"
      >
        {animated ? <Pause size={13} /> : <Play size={13} />}
        <span>{animated ? 'Pause' : 'Animate'}</span>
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

      {!isSimActive && !compact && (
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

      {!isSimActive && (
        <>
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
            style={{ minWidth: 46 }}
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
        </>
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

  const renderBody = () =>
    isSimActive && Simulator ? (
      <Simulator animated={animated} speed={speed} />
    ) : (
      <div className={stageClass} style={animStyle}>
        <div
          className="diagram-stage-inner"
          style={{
            transform: `scale(${zoom})`,
            width: zoom > 1 ? `${zoom * 100}%` : '100%',
          }}
          dangerouslySetInnerHTML={{ __html: enhancedSvg }}
        />
      </div>
    );

  return (
    <>
      <figure className="diagram-card" data-diagram-id={diagram.id}>
        <div className="diagram-toolbar">
          <div className="diagram-title-wrap">
            {Simulator && <Activity size={14} color="var(--brand)" />}
            <span>{diagram.title}</span>
          </div>
          {renderControls(false)}
        </div>

        {renderBody()}

        {(diagram.caption || diagram.captionHtml || showChapterLink) && (
          <figcaption className="diagram-caption prose">
            {diagram.captionHtml ? (
              <span dangerouslySetInnerHTML={{ __html: diagram.captionHtml }} />
            ) : (
              <span>{diagram.caption}</span>
            )}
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
            <div style={{ flex: 1, overflow: 'auto' }}>{renderBody()}</div>
            {(diagram.caption || diagram.captionHtml) && (
              <div className="diagram-caption prose">
                {diagram.captionHtml ? (
                  <span dangerouslySetInnerHTML={{ __html: diagram.captionHtml }} />
                ) : (
                  <span>{diagram.caption}</span>
                )}
                <span style={{ fontSize: 12 }}>Keys: + / − zoom · 0 reset · Esc close</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
