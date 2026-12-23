import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink, Search } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { SourceItem } from '../types';

type Cat = 'all' | 'rfc' | 'paper' | 'spec' | 'vendor' | 'press';

const CAT_LABELS: Record<Cat, string> = {
  all: 'All Sources',
  rfc: 'IETF RFCs',
  paper: 'Academic Papers & arXiv',
  spec: 'Specs & Internet-Drafts (UEC / OCP / MPI / IETF)',
  vendor: 'Vendor Docs & Engineering Blogs',
  press: 'Press & Analyst Reports',
};

export function SourcesPage() {
  const { manifest, loadSources } = useWorkbook();
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [category, setCategory] = useState<Cat>('all');
  const [query, setQuery] = useState('');
  const location = useLocation();

  useEffect(() => {
    loadSources().then(setSources).catch(() => {});
  }, [loadSources]);

  useEffect(() => {
    if (location.hash === '#credits' && sources.length > 0) {
      setTimeout(() => {
        document.getElementById('credits')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [location.hash, sources.length]);

  const counts = useMemo(() => {
    const map: Record<Cat, number> = { all: sources.length, rfc: 0, paper: 0, spec: 0, vendor: 0, press: 0 };
    for (const s of sources) map[s.category]++;
    return map;
  }, [sources]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sources.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (q && !`${s.label} ${s.url}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sources, category, query]);

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Bibliography &amp; Attribution</p>
        <h1 className="page-title">Primary Sources ({sources.length})</h1>
        <p className="page-sub">
          Standards, IETF RFCs, academic papers, open specifications, and engineering documentation referenced across
          all {manifest?.stats.chapters ?? ''} chapters.
        </p>
      </div>

      {manifest?.checkingClaimHtml && (
        <div
          className="card prose"
          style={{ marginBottom: 20, borderLeft: '4px solid var(--brand)' }}
          dangerouslySetInnerHTML={{ __html: manifest.checkingClaimHtml }}
        />
      )}

      <div className="filter-bar">
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 400 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--mut)' }}
          />
          <input
            type="text"
            className="input-control"
            style={{ width: '100%', paddingLeft: 34 }}
            placeholder="Search RFCs, authors, vendors, specs…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(Object.keys(CAT_LABELS) as Cat[]).map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${category === c ? ' active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {CAT_LABELS[c]} ({counts[c]})
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.map((s, idx) => (
          <div
            key={s.id}
            style={{
              padding: '12px 18px',
              borderBottom: idx < filtered.length - 1 ? '1px solid var(--line)' : 0,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: '1 1 360px' }}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontWeight: 700, color: 'var(--brand)', textDecoration: 'none' }}
              >
                {s.label} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
              </a>
              <div style={{ fontSize: 12, color: 'var(--mut)', fontFamily: 'var(--font-mono)', overflowWrap: 'anywhere' }}>
                {s.url}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span className="badge">{s.category.toUpperCase()}</span>
            </div>
          </div>
        ))}
      </div>

      {manifest?.creditsHtml && (
        <section id="credits" className="card prose" style={{ marginTop: 32 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 22, fontWeight: 800 }}>Credits and licences</h2>
          <div dangerouslySetInnerHTML={{ __html: manifest.creditsHtml }} />
        </section>
      )}
    </div>
  );
}
