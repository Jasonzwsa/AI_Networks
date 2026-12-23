import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import type { DiagramData, ReferenceItem } from '../types';
import { useWorkbook } from '../context/WorkbookContext';
import { InteractiveDiagram } from './InteractiveDiagram';

interface ChapterContentProps {
  bodyHtml: string;
  diagrams: DiagramData[];
  references: ReferenceItem[];
}

interface PopoverState {
  num: string;
  title: string;
  url: string;
  x: number;
  y: number;
}

/**
 * Splits chapter HTML around <div data-diagram-id="..."></div> placeholders so
 * diagrams render as first-class InteractiveDiagram React components while prose,
 * tables, code blocks, details accordions, and interactive citation popovers work seamlessly.
 */
export function ChapterContent({ bodyHtml, diagrams, references }: ChapterContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { showToast } = useWorkbook();
  const [popover, setPopover] = useState<PopoverState | null>(null);

  const diagramMap = useMemo(() => new Map(diagrams.map((d) => [d.id, d])), [diagrams]);

  const segments = useMemo(() => {
    const parts: ({ kind: 'html'; html: string } | { kind: 'diagram'; diagram: DiagramData })[] = [];
    const re = /<div data-diagram-id="([^"]+)"><\/div>/g;
    let last = 0;
    for (const m of bodyHtml.matchAll(re)) {
      const idx = m.index ?? 0;
      if (idx > last) {
        parts.push({ kind: 'html', html: bodyHtml.slice(last, idx) });
      }
      const diag = diagramMap.get(m[1]);
      if (diag) {
        parts.push({ kind: 'diagram', diagram: diag });
      }
      last = idx + m[0].length;
    }
    if (last < bodyHtml.length) {
      parts.push({ kind: 'html', html: bodyHtml.slice(last) });
    }
    return parts;
  }, [bodyHtml, diagramMap]);

  // Delegated click handler for internal links, code copy buttons, and citation popovers
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Copy code button
      const copyBtn = target.closest('button.copy') as HTMLButtonElement | null;
      if (copyBtn) {
        const codeText = copyBtn.closest('.code')?.querySelector('pre')?.textContent || '';
        navigator.clipboard
          ?.writeText(codeText)
          .then(() => {
            showToast('Code copied to clipboard');
          })
          .catch(() => {
            showToast('Copy failed — select manually');
          });
        return;
      }

      // 2. Inline citation link -> open rich popover (unless Ctrl/Cmd/Shift click)
      const citeLink = target.closest('sup.cite a') as HTMLAnchorElement | null;
      if (citeLink && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault();
        const rect = citeLink.getBoundingClientRect();
        const numText = citeLink.textContent || '';
        const num = Number(numText.replace(/[^\d]/g, ''));
        const refMatch = references.find((r) => r.num === num);
        const title = citeLink.getAttribute('title') || refMatch?.label || 'Source reference';
        const url = citeLink.getAttribute('href') || refMatch?.url || '';
        setPopover({
          num: numText,
          title,
          url,
          x: Math.min(window.innerWidth - 380, Math.max(16, rect.left - 40)),
          y: Math.min(window.innerHeight - 170, rect.bottom + 10),
        });
        return;
      }

      // 3. Internal chapter links (/chapter/slug)
      const anchor = target.closest('a') as HTMLAnchorElement | null;
      if (anchor) {
        const href = anchor.getAttribute('href') || '';
        if (href.startsWith('/chapter/')) {
          e.preventDefault();
          navigate(href);
        }
      }
    };

    const onDocClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && !t.closest('.cite-popover') && !t.closest('sup.cite')) {
        setPopover(null);
      }
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopover(null);
    };

    el.addEventListener('click', onClick);
    document.addEventListener('click', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      el.removeEventListener('click', onClick);
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, [navigate, references, showToast]);

  return (
    <div ref={containerRef} className="prose">
      {segments.map((seg, i) =>
        seg.kind === 'diagram' ? (
          <InteractiveDiagram key={seg.diagram.id} diagram={seg.diagram} />
        ) : (
          <div key={i} dangerouslySetInnerHTML={{ __html: seg.html }} />
        ),
      )}

      {popover && (
        <div
          className="cite-popover"
          style={{ left: popover.x, top: popover.y }}
          role="dialog"
          aria-label="Citation details"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge badge-brand">Citation {popover.num}</span>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 26, height: 26 }}
              onClick={() => setPopover(null)}
              aria-label="Close citation preview"
            >
              <X size={13} />
            </button>
          </div>
          <p style={{ margin: '0 0 10px', fontWeight: 700, lineHeight: 1.4 }}>{popover.title}</p>
          {popover.url && (
            <a
              href={popover.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-primary"
              style={{ width: '100%' }}
            >
              <span>Open Primary Source</span>
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
