import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { GlossaryItem } from '../types';

export function GlossaryPage() {
  const { loadGlossary } = useWorkbook();
  const [items, setItems] = useState<GlossaryItem[]>([]);
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [letter, setLetter] = useState('ALL');

  useEffect(() => {
    loadGlossary().then(setItems).catch(() => {});
  }, [loadGlossary]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams]);

  const letters = useMemo(() => {
    const set = new Set(items.map((i) => i.letter));
    return ['ALL', ...[...set].sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (letter !== 'ALL' && item.letter !== letter) return false;
      if (q) {
        return `${item.term} ${item.definition} ${item.chapterRef}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [items, query, letter]);

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Reference Dictionary</p>
        <h1 className="page-title">Glossary ({items.length} Terms)</h1>
        <p className="page-sub">
          Quick definitions for AI networking, RDMA, Linux, security, hardware, and protocol terms, each linked directly
          to its source chapter.
        </p>
      </div>

      <div className="filter-bar">
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--mut)' }}
          />
          <input
            type="text"
            className="input-control"
            style={{ width: '100%', paddingLeft: 34 }}
            placeholder="Filter terms (e.g. DCQCN, AllReduce, VNI, SPDM)…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (letter !== 'ALL') setLetter('ALL');
            }}
          />
        </div>
        <span className="badge" style={{ marginLeft: 'auto' }}>
          {filtered.length} terms
        </span>
      </div>

      <div className="alpha-bar" role="group" aria-label="Filter by starting letter">
        {letters.map((l) => (
          <button
            key={l}
            type="button"
            className={`chip${letter === l ? ' active' : ''}`}
            onClick={() => setLetter(l)}
          >
            {l}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            className="card"
            style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}
          >
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{item.term}</div>
              <p style={{ margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: 14.5 }}>{item.definition}</p>
            </div>
            {item.chapterSlug && (
              <div style={{ alignSelf: 'center' }}>
                <Link to={`/chapter/${item.chapterSlug}`} className="btn btn-sm">
                  <BookOpen size={13} />
                  <span>{item.chapterRef || item.chapterSlug}</span>
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
