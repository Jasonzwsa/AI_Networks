import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, Pause, Search } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { DiagramData } from '../types';
import { InteractiveDiagram } from '../components/InteractiveDiagram';

export function DiagramsPage() {
  const { manifest, loadDiagrams } = useWorkbook();
  const [diagrams, setDiagrams] = useState<DiagramData[]>([]);
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [partFilter, setPartFilter] = useState('all');
  const [animateAll, setAnimateAll] = useState(false);

  const focusId = searchParams.get('focus');

  useEffect(() => {
    loadDiagrams().then(setDiagrams).catch(() => {});
  }, [loadDiagrams]);

  useEffect(() => {
    if (!focusId || diagrams.length === 0) return;
    const el = document.querySelector(`[data-diagram-id="${focusId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [focusId, diagrams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return diagrams.filter((d) => {
      if (partFilter !== 'all' && d.partId !== partFilter) return false;
      if (q) {
        return `${d.title} ${d.caption} ${d.chapterTitle} ${d.partTitle}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [diagrams, query, partFilter]);

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Interactive Diagram Studio</p>
        <h1 className="page-title">Architecture &amp; Protocol Diagrams ({diagrams.length})</h1>
        <p className="page-sub">
          Explore every architecture and protocol diagram on this website with live flow animation, zoom, inspection
          mode, and fullscreen view — architected for richer step-by-step protocol simulations in future iterations.
        </p>
      </div>

      <div className="filter-bar">
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--mut)' }}
          />
          <input
            type="text"
            className="input-control"
            style={{ width: '100%', paddingLeft: 34 }}
            placeholder="Filter diagrams (e.g. Ring AllReduce, Clos, EVPN, ECN)…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="input-control"
          value={partFilter}
          onChange={(e) => setPartFilter(e.target.value)}
          aria-label="Filter diagrams by part"
        >
          <option value="all">All parts</option>
          {manifest?.parts.map((p) => (
            <option key={p.id} value={p.id}>
              Part {p.index}: {p.title}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={`btn${animateAll ? ' btn-primary' : ''}`}
          onClick={() => setAnimateAll((a) => !a)}
        >
          {animateAll ? <Pause size={15} /> : <Play size={15} />}
          <span>{animateAll ? 'Pause All Flows' : 'Animate All Flows'}</span>
        </button>

        <span className="badge" style={{ marginLeft: 'auto' }}>
          Showing {filtered.length} of {diagrams.length}
        </span>
      </div>

      <div className="diagrams-grid">
        {filtered.map((d) => (
          <InteractiveDiagram
            key={d.id}
            diagram={d}
            defaultAnimated={animateAll}
            showChapterLink={true}
          />
        ))}
      </div>
    </div>
  );
}
