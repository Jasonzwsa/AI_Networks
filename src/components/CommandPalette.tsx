import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, BookOpen, BookMarked, Network, CornerDownLeft } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { SearchEntry } from '../types';

export function CommandPalette() {
  const { manifest, searchOpen, setSearchOpen, loadSearchIndex } = useWorkbook();
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'chapter' | 'glossary' | 'diagram'>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return;
    loadSearchIndex().then(setEntries).catch(() => {});
    setTimeout(() => inputRef.current?.focus(), 20);
  }, [searchOpen, loadSearchIndex]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    return entries
      .filter((e) => (typeFilter === 'all' ? true : e.type === typeFilter))
      .map((e) => {
        if (tokens.length === 0) return { entry: e, score: e.type === 'chapter' ? 2 : 1 };
        const titleLow = e.title.toLowerCase();
        let score = 0;
        for (const t of tokens) {
          if (titleLow.includes(t)) score += 10;
          else if (e.keywords.includes(t)) score += 3;
          else return null;
        }
        return { entry: e, score };
      })
      .filter((x): x is { entry: SearchEntry; score: number } => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.entry);
  }, [entries, query, typeFilter]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, typeFilter]);

  if (!searchOpen) return null;

  const openEntry = (entry: SearchEntry) => {
    setSearchOpen(false);
    setQuery('');
    if (entry.type === 'chapter') {
      navigate(`/chapter/${entry.id}`);
    } else if (entry.type === 'diagram') {
      navigate(`/diagrams?focus=${encodeURIComponent(entry.id)}`);
    } else {
      navigate(`/glossary?q=${encodeURIComponent(entry.title)}`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      openEntry(results[selectedIdx]);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search site"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="cmd-panel">
        <div className="cmd-input-row">
          <Search size={18} color="var(--brand)" />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder={`Search ${manifest?.stats.chapters ?? ''} chapters, ${manifest?.stats.glossaryTerms ?? ''} glossary terms, ${manifest?.stats.diagrams ?? ''} diagrams (e.g. RoCEv2, RFC 7938, UEC, PFC)…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 6,
            padding: '8px 14px',
            borderBottom: '1px solid var(--line)',
            background: 'var(--bg-elevated)',
          }}
        >
          {(['all', 'chapter', 'glossary', 'diagram'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`chip${typeFilter === t ? ' active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'all' ? 'All' : t === 'chapter' ? 'Chapters' : t === 'glossary' ? 'Glossary' : 'Diagrams'}
            </button>
          ))}
        </div>

        <div className="cmd-results">
          {results.length === 0 ? (
            <p style={{ padding: 24, textAlign: 'center', color: 'var(--mut)' }}>
              No matches found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item, idx) => (
              <button
                key={`${item.type}-${item.id}`}
                type="button"
                className={`cmd-item${idx === selectedIdx ? ' selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => openEntry(item)}
              >
                <div className="cmd-item-head">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    {item.type === 'chapter' && <BookOpen size={14} color="var(--brand)" />}
                    {item.type === 'glossary' && <BookMarked size={14} color="var(--acc)" />}
                    {item.type === 'diagram' && <Network size={14} color="var(--good)" />}
                    <span className="cmd-item-title">{item.title}</span>
                  </span>
                  <span className="badge">{item.part || item.type}</span>
                </div>
                {item.snippet && <span className="cmd-item-snippet">{item.snippet}</span>}
              </button>
            ))
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px 14px',
            borderTop: '1px solid var(--line)',
            fontSize: 12,
            color: 'var(--mut)',
            background: 'var(--bg-elevated)',
          }}
        >
          <span>
            <CornerDownLeft size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Enter to open · ↑↓ to navigate · Esc to close
          </span>
          <span>{results.length} shown</span>
        </div>
      </div>
    </div>
  );
}
