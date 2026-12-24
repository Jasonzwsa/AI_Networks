import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  ExternalLink,
  HelpCircle,
  Network,
} from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import { InteractiveDiagram } from '../components/InteractiveDiagram';

export function HomePage() {
  const { manifest, readChapters, lastChapter, quizAnswers } = useWorkbook();
  if (!manifest) return null;

  const { stats, parts, heroDiagram, chapters } = manifest;
  const continueSlug = lastChapter || chapters[0]?.slug || 'dl-learn';
  const continueChapter = chapters.find((c) => c.slug === continueSlug);
  const answeredQuizCount = Object.keys(quizAnswers).length;
  const pctRead = Math.round((readChapters.size / stats.chapters) * 100);

  return (
    <div className="page-wrap">
      <section className="hero-grid">
        <div>
          <span className="badge badge-brand">
            <Network size={13} />
            <span>Vendor-neutral AI Infrastructure &amp; Security Reference</span>
          </span>
          <h1 className="hero-title">{manifest.title}</h1>
          <p className="page-sub" style={{ marginTop: 0 }}>
            {manifest.subtitle}
          </p>

          <div className="hero-actions">
            <Link to={`/chapter/${continueSlug}`} className="btn btn-primary">
              <BookOpen size={16} />
              <span>
                {lastChapter ? `Continue: ${continueChapter?.numberLabel}` : 'Start Reading (Primer 1)'}
              </span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/skills" className="btn">
              <Compass size={16} />
              <span>Skills Map</span>
            </Link>
            <Link to="/quiz" className="btn">
              <HelpCircle size={16} />
              <span>Quiz Studio ({stats.quizQuestions})</span>
            </Link>
            <Link to="/diagrams" className="btn">
              <Network size={16} />
              <span>Diagrams ({stats.diagrams})</span>
            </Link>
            <Link to="/calculators" className="btn">
              <Calculator size={16} />
              <span>Calculators</span>
            </Link>
          </div>

          <div
            className="card"
            style={{
              marginTop: 22,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
              padding: '12px 16px',
            }}
          >
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--mut)' }}>YOUR PROGRESS</div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {readChapters.size} / {stats.chapters} chapters ({pctRead}%) · {answeredQuizCount} /{' '}
                {stats.quizQuestions} quiz answered
              </div>
            </div>
            <Link to="/glossary" className="btn btn-sm">
              <BookMarked size={13} />
              <span>Browse Glossary ({stats.glossaryTerms})</span>
            </Link>
          </div>

          <p style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--mut)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span>Open-source project (MIT / CC BY-SA 4.0)</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://www.netlify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="netlify-credit"
            >
              This site is powered by Netlify
              <ExternalLink size={12} />
            </a>
          </p>
        </div>

        <div>
          {heroDiagram && (
            <InteractiveDiagram diagram={heroDiagram} defaultAnimated={true} compact={true} />
          )}
        </div>
      </section>

      <section className="stats-strip" aria-label="Site statistics">
        <div className="stat-card">
          <div className="stat-value">{stats.chapters}</div>
          <div className="stat-label">Chapters across {stats.parts} parts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.diagrams}</div>
          <div className="stat-label">Interactive SVG diagrams</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.quizQuestions}</div>
          <div className="stat-label">Practice quiz questions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.glossaryTerms}</div>
          <div className="stat-label">Glossary terms</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.sources}</div>
          <div className="stat-label">Referenced primary sources</div>
        </div>
      </section>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
          <div>
            <p className="page-kicker">Curriculum</p>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>All {stats.parts} Parts</h2>
          </div>
          <Link to="/skills" className="text-btn">
            Browse by skill area →
          </Link>
        </div>

        <div className="parts-grid">
          {parts.map((part) => {
            const done = part.chapters.filter((c) => readChapters.has(c.slug)).length;
            const totalMin = part.chapters.reduce((acc, c) => acc + c.readMinutes, 0);
            return (
              <div key={part.id} className="part-card">
                <div className="part-card-head">
                  <div>
                    <div className="part-card-num">Part {part.index}</div>
                    <h3>{part.title}</h3>
                  </div>
                  <span className="badge">
                    {done}/{part.chapters.length} · ~{totalMin}m
                  </span>
                </div>

                <ul className="part-card-chapters">
                  {part.chapters.map((ch) => {
                    const isRead = readChapters.has(ch.slug);
                    const shortNum = ch.numberLabel.replace('Primer ', 'P').replace('Chapter ', '');
                    return (
                      <li key={ch.slug}>
                        <Link to={`/chapter/${ch.slug}`}>
                          <span>
                            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, marginRight: 6, color: 'var(--mut)' }}>
                              {shortNum}
                            </strong>
                            {ch.title}
                          </span>
                          {isRead && <CheckCircle2 size={14} color="var(--good)" style={{ flexShrink: 0 }} />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
