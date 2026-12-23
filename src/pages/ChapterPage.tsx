import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  HelpCircle,
  Library,
  Network,
  ShieldCheck,
} from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { ChapterDetail } from '../types';
import { ChapterContent } from '../components/ChapterContent';

export function ChapterPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    manifest,
    loadChapter,
    readChapters,
    toggleRead,
    bookmarks,
    toggleBookmark,
    setLastChapter,
  } = useWorkbook();

  const [chapter, setChapter] = useState<ChapterDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [activeHeading, setActiveHeading] = useState<string>('');

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setErr(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    loadChapter(slug)
      .then((data) => {
        if (cancelled) return;
        setChapter(data);
        setLastChapter(slug);
        setActiveHeading(data.headings[0]?.id || '');
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setErr(String(e));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, loadChapter, setLastChapter]);

  // Scroll-spy for right-rail "On this page" TOC
  useEffect(() => {
    if (!chapter || chapter.headings.length === 0) return;
    const elements = chapter.headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveHeading(visible.target.id);
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 },
    );

    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [chapter]);

  if (loading) {
    return (
      <div className="page-wrap">
        <p style={{ color: 'var(--mut)' }}>Loading chapter…</p>
      </div>
    );
  }

  if (err || !chapter || !manifest) {
    return (
      <div className="page-wrap">
        <h1>Chapter not found</h1>
        <p style={{ color: 'var(--mut)' }}>{err}</p>
        <Link to="/" className="btn btn-primary">
          Return to overview
        </Link>
      </div>
    );
  }

  const idx = manifest.chapters.findIndex((c) => c.slug === chapter.slug);
  const prevChapter = idx > 0 ? manifest.chapters[idx - 1] : null;
  const nextChapter = idx >= 0 && idx < manifest.chapters.length - 1 ? manifest.chapters[idx + 1] : null;
  const isRead = readChapters.has(chapter.slug);
  const isSaved = bookmarks.has(chapter.slug);

  return (
    <div className="chapter-layout">
      <article>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Workbook</Link>
          <span>/</span>
          <span>{chapter.partTitle}</span>
          <span>/</span>
          <span style={{ color: 'var(--ink)' }}>{chapter.numberLabel}</span>
        </nav>

        <header className="chapter-header">
          <p className="page-kicker">{chapter.kick}</p>
          <h1 className="page-title">{chapter.title}</h1>

          <div className="chapter-meta-row">
            <span className="badge">
              <Clock size={12} /> {chapter.readMinutes} min read
            </span>
            {chapter.diagramCount > 0 && (
              <span className="badge badge-brand">
                <Network size={12} /> {chapter.diagramCount} interactive diagram
                {chapter.diagramCount > 1 ? 's' : ''}
              </span>
            )}
            <span className="badge">
              <Library size={12} /> {chapter.references.length} reference
              {chapter.references.length === 1 ? '' : 's'}
            </span>
            {chapter.quizCount > 0 && (
              <Link
                to={`/quiz?ch=${chapter.slug}`}
                className="badge badge-brand"
                style={{ textDecoration: 'none' }}
              >
                <HelpCircle size={12} /> {chapter.quizCount} quiz questions
              </Link>
            )}

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`btn btn-sm${isSaved ? ' btn-primary' : ''}`}
                onClick={() => toggleBookmark(chapter.slug)}
              >
                <Bookmark size={13} fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm${isRead ? ' btn-good' : ''}`}
                onClick={() => toggleRead(chapter.slug)}
              >
                <CheckCircle2 size={13} />
                <span>{isRead ? 'Completed' : 'Mark read'}</span>
              </button>
            </div>
          </div>

          {chapter.lead && <p className="chapter-lead">{chapter.lead}</p>}
        </header>

        {chapter.patches.length > 0 && (
          <details className="audit-banner">
            <summary>
              <ShieldCheck size={16} />
              <span>
                Verified Audit Updates applied to this chapter ({chapter.patches.length}{' '}
                {chapter.patches.length === 1 ? 'refinement' : 'refinements'})
              </span>
            </summary>
            <ul>
              {chapter.patches.map((p) => (
                <li key={p.id}>
                  <strong>[{p.severity.toUpperCase()}]</strong> {p.summary}
                </li>
              ))}
            </ul>
          </details>
        )}

        <ChapterContent
          bodyHtml={chapter.bodyHtml}
          diagrams={chapter.diagrams}
          references={chapter.references}
        />

        {chapter.references.length > 0 && (
          <section className="refs-card" id="chapter-references" aria-label="Chapter references">
            <h3>
              <Library size={16} color="var(--brand)" />
              <span>References ({chapter.references.length})</span>
            </h3>
            <ol className="refs-list">
              {chapter.references.map((ref) => (
                <li key={`${ref.num}-${ref.url}`}>
                  {ref.url ? (
                    <a href={ref.url} target="_blank" rel="noopener noreferrer">
                      {ref.label} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                    </a>
                  ) : (
                    <span>{ref.label}</span>
                  )}
                  {ref.addedByAudit && (
                    <span className="badge badge-good" style={{ marginLeft: 8, fontSize: 10.5 }}>
                      Added in audit
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        <div
          className="card"
          style={{
            marginTop: 24,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className={`btn${isRead ? ' btn-good' : ' btn-primary'}`}
              onClick={() => toggleRead(chapter.slug)}
            >
              <CheckCircle2 size={16} />
              <span>{isRead ? 'Marked as Read ✓' : 'Mark Chapter as Read'}</span>
            </button>
          </div>
          {chapter.quizCount > 0 && (
            <Link to={`/quiz?ch=${chapter.slug}`} className="btn">
              <HelpCircle size={15} />
              <span>Practice {chapter.quizCount} Questions for this Chapter →</span>
            </Link>
          )}
        </div>

        <nav className="chapter-footer-nav" aria-label="Previous and next chapters">
          {prevChapter ? (
            <Link to={`/chapter/${prevChapter.slug}`} className="prev-next-card">
              <span style={{ fontSize: 12, color: 'var(--mut)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ChevronLeft size={14} /> Previous · {prevChapter.numberLabel}
              </span>
              <strong>{prevChapter.title}</strong>
            </Link>
          ) : (
            <div />
          )}

          {nextChapter ? (
            <Link to={`/chapter/${nextChapter.slug}`} className="prev-next-card next">
              <span style={{ fontSize: 12, color: 'var(--mut)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                Next · {nextChapter.numberLabel} <ChevronRight size={14} />
              </span>
              <strong>{nextChapter.title}</strong>
            </Link>
          ) : (
            <Link to="/quiz" className="prev-next-card next">
              <span style={{ fontSize: 12, color: 'var(--mut)', fontWeight: 700 }}>Finished all chapters!</span>
              <strong>Test your knowledge in the Quiz Studio →</strong>
            </Link>
          )}
        </nav>
      </article>

      <aside className="on-this-page" aria-label="On this page">
        <p className="otp-title">On This Page</p>
        <ul className="otp-list">
          {chapter.headings.map((h) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className={activeHeading === h.id ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                  setActiveHeading(h.id);
                }}
              >
                {h.text}
              </a>
            </li>
          ))}
          {chapter.references.length > 0 && (
            <li>
              <a
                href="#chapter-references"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('chapter-references')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                References ({chapter.references.length})
              </a>
            </li>
          )}
        </ul>
      </aside>
    </div>
  );
}
