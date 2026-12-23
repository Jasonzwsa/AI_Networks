import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';

export function SkillsMapPage() {
  const { manifest, readChapters } = useWorkbook();
  if (!manifest) return null;

  const chMap = new Map(manifest.chapters.map((c) => [c.slug, c]));

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Start Here</p>
        <h1 className="page-title">Skills Map</h1>
        <p className="page-sub">
          Jump straight into any engineering domain. Chapters build on one another, but every skill track can be studied
          independently.
        </p>
      </div>

      {manifest.checkingClaimHtml && (
        <div
          className="card prose"
          style={{ marginBottom: 20, borderLeft: '4px solid var(--brand)' }}
          dangerouslySetInnerHTML={{ __html: manifest.checkingClaimHtml }}
        />
      )}

      <div style={{ display: 'grid', gap: 14 }}>
        {manifest.skillsMap.map((row, idx) => {
          const totalMin = row.chapters.reduce((acc, c) => acc + (chMap.get(c.slug)?.readMinutes || 4), 0);
          const doneCount = row.chapters.filter((c) => readChapters.has(c.slug)).length;
          return (
            <div key={idx} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 12,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{row.area}</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className="badge">
                    <Clock size={12} /> ~{totalMin} min
                  </span>
                  <span className={`badge${doneCount === row.chapters.length ? ' badge-good' : ''}`}>
                    {doneCount}/{row.chapters.length} read
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {row.chapters.map((c) => {
                  const isRead = readChapters.has(c.slug);
                  return (
                    <Link
                      key={c.slug}
                      to={`/chapter/${c.slug}`}
                      className={`btn btn-sm${isRead ? ' btn-good' : ''}`}
                    >
                      {isRead && <CheckCircle2 size={13} />}
                      <span>{c.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
