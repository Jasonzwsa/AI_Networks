import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Search,
  X,
  CheckCircle2,
  Bookmark,
  Network,
  Sun,
  Moon,
} from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';

type FilterMode = 'all' | 'unread' | 'bookmarked' | 'diagrams';

const MOBILE_LINKS = [
  { to: '/', label: 'Overview' },
  { to: '/skills', label: 'Skills' },
  { to: '/diagrams', label: 'Diagrams' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/glossary', label: 'Glossary' },
  { to: '/sources', label: 'Sources' },
];

export function Sidebar() {
  const { manifest, readChapters, bookmarks, sidebarOpen, setSidebarOpen, theme, toggleTheme } = useWorkbook();
  const { slug: activeSlug } = useParams();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [openParts, setOpenParts] = useState<Set<string>>(() => new Set(['part-deep-learning-for-network-engineers', 'part-foundations']));

  // Auto-expand the part containing the active chapter
  useEffect(() => {
    if (!manifest || !activeSlug) return;
    const owner = manifest.parts.find((p) => p.chapters.some((c) => c.slug === activeSlug));
    if (owner) {
      setOpenParts((prev) => {
        if (prev.has(owner.id)) return prev;
        const next = new Set(prev);
        next.add(owner.id);
        return next;
      });
    }
  }, [manifest, activeSlug]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  const filteredParts = useMemo(() => {
    if (!manifest) return [];
    const q = query.trim().toLowerCase();
    return manifest.parts
      .map((part) => {
        const chapters = part.chapters.filter((ch) => {
          if (filterMode === 'unread' && readChapters.has(ch.slug)) return false;
          if (filterMode === 'bookmarked' && !bookmarks.has(ch.slug)) return false;
          if (filterMode === 'diagrams' && ch.diagramCount === 0) return false;
          if (q) {
            const hay = `${ch.numberLabel} ${ch.title} ${part.title}`.toLowerCase();
            return hay.includes(q);
          }
          return true;
        });
        return { ...part, chapters };
      })
      .filter((p) => p.chapters.length > 0);
  }, [manifest, query, filterMode, readChapters, bookmarks]);

  const allExpanded = manifest ? openParts.size >= manifest.parts.length : false;

  const toggleAllParts = () => {
    if (!manifest) return;
    if (allExpanded) {
      setOpenParts(new Set());
    } else {
      setOpenParts(new Set(manifest.parts.map((p) => p.id)));
    }
  };

  const togglePart = (id: string) => {
    setOpenParts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visibleCount = filteredParts.reduce((acc, p) => acc + p.chapters.length, 0);

  return (
    <>
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Chapters menu">
        <div className="sidebar-mobile-nav">
          {MOBILE_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `chip${isActive ? ' active' : ''}`}
              style={{ textDecoration: 'none' }}
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            className="chip"
            onClick={toggleTheme}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginLeft: 'auto' }}
          >
            {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>

        <div className="sidebar-header">
          <div className="sidebar-filter-box">
            <Search size={14} />
            <input
              type="text"
              className="sidebar-filter-input"
              placeholder={`Filter ${manifest?.stats.chapters ?? ''} chapters…`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter chapters"
            />
            {query && (
              <button
                type="button"
                className="sidebar-filter-clear"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="sidebar-chips" role="group" aria-label="Chapter filter">
            {(
              [
                ['all', 'All'],
                ['unread', 'Unread'],
                ['bookmarked', `Saved (${bookmarks.size})`],
                ['diagrams', 'Diagrams'],
              ] as [FilterMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`chip${filterMode === mode ? ' active' : ''}`}
                onClick={() => setFilterMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="sidebar-controls">
            <span>
              {visibleCount} chapter{visibleCount === 1 ? '' : 's'}
            </span>
            <button type="button" className="text-btn" onClick={toggleAllParts}>
              {allExpanded ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
        </div>

        <div className="sidebar-scroll">
          {filteredParts.length === 0 ? (
            <p style={{ padding: '16px 12px', fontSize: 13, color: 'var(--mut)' }}>
              No chapters match this filter.
            </p>
          ) : (
            filteredParts.map((part) => {
              const isOpen = query.trim().length > 0 || filterMode !== 'all' || openParts.has(part.id);
              const readInPart = part.chapters.filter((c) => readChapters.has(c.slug)).length;
              const pct = Math.round((readInPart / part.chapters.length) * 100);
              return (
                <div key={part.id} className="part-group">
                  <button
                    type="button"
                    className="part-toggle"
                    onClick={() => togglePart(part.id)}
                    aria-expanded={isOpen}
                  >
                    {isOpen ? (
                      <ChevronDown size={15} color="var(--mut)" />
                    ) : (
                      <ChevronRight size={15} color="var(--mut)" />
                    )}
                    <span className="part-toggle-title">{part.title}</span>
                    <span className="part-count">
                      {readInPart}/{part.chapters.length}
                    </span>
                  </button>

                  <div className="part-progress-bar" aria-hidden="true">
                    <div className="part-progress-fill" style={{ width: `${pct}%` }} />
                  </div>

                  {isOpen && (
                    <ul className="chapter-list">
                      {part.chapters.map((ch) => {
                        const isRead = readChapters.has(ch.slug);
                        const isSaved = bookmarks.has(ch.slug);
                        const shortNum = ch.numberLabel
                          .replace('Primer ', 'P')
                          .replace('Chapter ', '');
                        return (
                          <li key={ch.slug}>
                            <NavLink
                              to={`/chapter/${ch.slug}`}
                              className={({ isActive }) =>
                                `chapter-nav-item${isActive ? ' active' : ''}`
                              }
                            >
                              <span className="chapter-nav-num">{shortNum}</span>
                              <span className="chapter-nav-text">{ch.title}</span>
                              <span className="chapter-nav-icons">
                                {ch.diagramCount > 0 && (
                                  <span title={`${ch.diagramCount} diagram(s)`}>
                                    <Network size={12} color="var(--mut)" />
                                  </span>
                                )}
                                {isSaved && (
                                  <span title="Bookmarked">
                                    <Bookmark size={12} fill="var(--acc)" color="var(--acc)" />
                                  </span>
                                )}
                                {isRead && (
                                  <span title="Completed">
                                    <CheckCircle2 size={13} color="var(--good)" />
                                  </span>
                                )}
                              </span>
                            </NavLink>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
