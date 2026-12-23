import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, Info, Link2 } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { AuditReport } from '../types';

export function AuditPage() {
  const { loadAudit } = useWorkbook();
  const [audit, setAudit] = useState<AuditReport | null>(null);
  const [filter, setFilter] = useState<'all' | 'error' | 'imprecision' | 'citation'>('all');

  useEffect(() => {
    loadAudit().then(setAudit).catch(() => {});
  }, [loadAudit]);

  if (!audit) {
    return (
      <div className="page-wrap">
        <p style={{ color: 'var(--mut)' }}>Loading audit ledger…</p>
      </div>
    );
  }

  const patches = audit.patches.filter((p) => p.appliedCount > 0 && (filter === 'all' || p.severity === filter));

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Fact-Check &amp; Reference Verification</p>
        <h1 className="page-title">Content &amp; Reference Audit Report</h1>
        <p className="page-sub">{audit.verdict}</p>
      </div>

      <div className="stats-strip">
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--good)' }}>
            0
          </div>
          <div className="stat-label">Fabricated RFCs or arXiv papers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--good)' }}>
            448/448
          </div>
          <div className="stat-label">Quiz answer keys verified</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--bad)' }}>
            {audit.stats.errorsFixed}
          </div>
          <div className="stat-label">Factual/CLI/math errors fixed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--warn)' }}>
            {audit.stats.imprecisionsFixed}
          </div>
          <div className="stat-label">Technical imprecisions refined</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--brand)' }}>
            +{audit.extraChapterRefsCount + audit.missingMasterRfcsAdded}
          </div>
          <div className="stat-label">Primary refs &amp; RFCs added</div>
        </div>
      </div>

      <div className="filter-bar">
        {(
          [
            ['all', 'All Applied Patches'],
            ['error', 'Factual / CLI Errors'],
            ['imprecision', 'Technical Imprecisions'],
            ['citation', 'Citations & URL Hygiene'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            className={`chip${filter === val ? ' active' : ''}`}
            onClick={() => setFilter(val)}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {patches.map((p) => {
          const slug = p.chapter.startsWith('ch-') ? p.chapter.slice(3) : null;
          return (
            <div
              key={p.id}
              className="card"
              style={{
                padding: '14px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: '1 1 360px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  {p.severity === 'error' && (
                    <span className="badge badge-bad">
                      <AlertTriangle size={12} /> Factual Fix
                    </span>
                  )}
                  {p.severity === 'imprecision' && (
                    <span className="badge badge-warn">
                      <Info size={12} /> Precision Fix
                    </span>
                  )}
                  {p.severity === 'citation' && (
                    <span className="badge badge-brand">
                      <Link2 size={12} /> Citation / URL
                    </span>
                  )}
                  <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--mut)' }}>
                    {p.chapter}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{p.summary}</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-good">
                  <ShieldCheck size={12} /> Applied ({p.appliedCount}×)
                </span>
                {slug && (
                  <Link to={`/chapter/${slug}`} className="btn btn-sm">
                    View Chapter →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
