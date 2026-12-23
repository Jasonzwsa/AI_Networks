import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Flag,
  RotateCcw,
  Shuffle,
  Search,
  CheckCircle2,
  XCircle,
  BookOpen,
} from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';
import type { QuizQuestion } from '../types';

type StatusFilter = 'all' | 'unanswered' | 'wrong' | 'correct' | 'flagged';
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function QuizPage() {
  const {
    manifest,
    loadQuiz,
    quizAnswers,
    answerQuiz,
    clearQuizAnswer,
    resetAllQuiz,
    flaggedQuiz,
    toggleFlagQuiz,
  } = useWorkbook();

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [chapterFilter, setChapterFilter] = useState(() => searchParams.get('ch') || 'all');
  const [partFilter, setPartFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [pageSize, setPageSize] = useState(25);
  const [drillIds, setDrillIds] = useState<string[] | null>(null);

  useEffect(() => {
    loadQuiz().then(setQuestions).catch(() => {});
  }, [loadQuiz]);

  useEffect(() => {
    const ch = searchParams.get('ch');
    if (ch) {
      setChapterFilter(ch);
      setPartFilter('all');
      setDrillIds(null);
    }
  }, [searchParams]);

  const stats = useMemo(() => {
    let answered = 0;
    let right = 0;
    for (const q of questions) {
      const a = quizAnswers[q.id];
      if (a !== undefined) {
        answered++;
        if (a === q.answerIndex) right++;
      }
    }
    return { total: questions.length, answered, right };
  }, [questions, quizAnswers]);

  const filtered = useMemo(() => {
    if (drillIds) {
      const map = new Map(questions.map((q) => [q.id, q]));
      return drillIds.map((id) => map.get(id)).filter((q): q is QuizQuestion => q !== undefined);
    }

    const qLow = query.trim().toLowerCase();
    return questions.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterSlug !== chapterFilter) return false;
      if (partFilter !== 'all' && q.partId !== partFilter) return false;
      const picked = quizAnswers[q.id];
      if (statusFilter === 'unanswered' && picked !== undefined) return false;
      if (statusFilter === 'wrong' && (picked === undefined || picked === q.answerIndex)) return false;
      if (statusFilter === 'correct' && picked !== q.answerIndex) return false;
      if (statusFilter === 'flagged' && !flaggedQuiz.has(q.id)) return false;
      if (qLow) {
        const hay = `${q.question} ${q.options.join(' ')} ${q.chapterTitle} ${q.explanation}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      return true;
    });
  }, [questions, drillIds, chapterFilter, partFilter, statusFilter, query, quizAnswers, flaggedQuiz]);

  const startRandomDrill = (count: number) => {
    const pool = [...filtered];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setDrillIds(pool.slice(0, count).map((q) => q.id));
    setPageSize(count);
  };

  const visible = filtered.slice(0, pageSize);
  const accuracy = stats.answered > 0 ? Math.round((stats.right / stats.answered) * 100) : 0;

  return (
    <div className="page-wrap">
      <div className="page-header">
        <p className="page-kicker">Interactive Assessment</p>
        <h1 className="page-title">Quiz Studio ({questions.length} Questions)</h1>
        <p className="page-sub">
          Every answer key and explanation has been verified across all 71 chapters. Filter by part, chapter, or status,
          or launch a shuffled quick drill. Progress stays saved in your browser.
        </p>
      </div>

      <div className="stats-strip" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--good)' }}>
            {stats.right} / {stats.answered}
          </div>
          <div className="stat-label">Correct ({accuracy}% accuracy)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.total - stats.answered}</div>
          <div className="stat-label">Remaining unanswered</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{flaggedQuiz.size}</div>
          <div className="stat-label">Flagged for review</div>
        </div>
        <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => startRandomDrill(10)}>
              <Shuffle size={13} /> 10-Q Drill
            </button>
            <button type="button" className="btn btn-sm" onClick={() => startRandomDrill(25)}>
              25-Q Drill
            </button>
            {drillIds && (
              <button type="button" className="btn btn-sm" onClick={() => setDrillIds(null)}>
                Exit Drill
              </button>
            )}
          </div>
          {stats.answered > 0 && (
            <button
              type="button"
              className="text-btn"
              style={{ textAlign: 'left', color: 'var(--bad)' }}
              onClick={() => {
                if (window.confirm('Reset all saved quiz answers?')) resetAllQuiz();
              }}
            >
              Reset all answers
            </button>
          )}
        </div>
      </div>

      {!drillIds && (
        <div className="filter-bar">
          <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--mut)' }}
            />
            <input
              type="text"
              className="input-control"
              style={{ width: '100%', paddingLeft: 34 }}
              placeholder="Search questions…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="input-control"
            value={partFilter}
            onChange={(e) => {
              setPartFilter(e.target.value);
              setChapterFilter('all');
              setSearchParams({});
            }}
            aria-label="Filter by part"
          >
            <option value="all">All parts</option>
            {manifest?.parts.map((p) => (
              <option key={p.id} value={p.id}>
                Part {p.index}: {p.title}
              </option>
            ))}
          </select>

          <select
            className="input-control"
            style={{ maxWidth: 300 }}
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value);
              setPartFilter('all');
              if (e.target.value === 'all') setSearchParams({});
              else setSearchParams({ ch: e.target.value });
            }}
            aria-label="Filter by chapter"
          >
            <option value="all">All chapters</option>
            {manifest?.chapters.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.numberLabel}: {c.title}
              </option>
            ))}
          </select>

          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {(['all', 'unanswered', 'wrong', 'correct', 'flagged'] as StatusFilter[]).map((st) => (
              <button
                key={st}
                type="button"
                className={`chip${statusFilter === st ? ' active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st[0].toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {drillIds && (
        <div
          className="card"
          style={{
            marginBottom: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--brand-soft)',
          }}
        >
          <strong>Quick Drill Mode — {drillIds.length} shuffled questions</strong>
          <button type="button" className="btn btn-sm" onClick={() => setDrillIds(null)}>
            Back to Full Bank
          </button>
        </div>
      )}

      <p style={{ fontSize: 13.5, color: 'var(--mut)', marginBottom: 14 }}>
        Showing {visible.length} of {filtered.length} matching questions
      </p>

      {visible.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--mut)' }}>No questions match your current filters.</p>
        </div>
      ) : (
        visible.map((q) => {
          const picked = quizAnswers[q.id];
          const answered = picked !== undefined;
          const isCorrect = answered && picked === q.answerIndex;
          const isFlagged = flaggedQuiz.has(q.id);

          return (
            <article
              key={q.id}
              className={`quiz-card${answered ? (isCorrect ? ' correct' : ' wrong') : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5, color: 'var(--mut)' }}>
                  <span className="badge">Q{q.num}</span>
                  <Link
                    to={`/chapter/${q.chapterSlug}`}
                    style={{ textDecoration: 'none', fontWeight: 700, color: 'var(--brand)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <BookOpen size={12} /> {q.chapterNumber}: {q.chapterTitle}
                  </Link>
                  {q.duplicateOf && (
                    <span className="badge badge-warn" title={`Also appears as ${q.duplicateOf.toUpperCase()}`}>
                      Similar to {q.duplicateOf.toUpperCase()}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className={`btn btn-sm${isFlagged ? ' btn-primary' : ''}`}
                  onClick={() => toggleFlagQuiz(q.id)}
                  title="Flag question for later review"
                >
                  <Flag size={12} />
                  <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>

              <h3 style={{ margin: '10px 0 0', fontSize: 16.5, fontWeight: 700, lineHeight: 1.4 }}>{q.question}</h3>

              <div className="quiz-options">
                {q.options.map((opt, idx) => {
                  let cls = 'quiz-option';
                  if (answered) {
                    if (idx === q.answerIndex) cls += ' is-correct';
                    else if (idx === picked) cls += ' is-wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={answered}
                      onClick={() => answerQuiz(q.id, idx)}
                    >
                      <span className="quiz-option-letter">{LETTERS[idx] || idx + 1}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="quiz-feedback">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: isCorrect ? 'var(--good)' : 'var(--bad)' }}>
                      {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      <span>{isCorrect ? 'Correct!' : `Not quite — answer is ${LETTERS[q.answerIndex]}`}</span>
                    </strong>
                    <button type="button" className="btn btn-sm" onClick={() => clearQuizAnswer(q.id)}>
                      <RotateCcw size={12} /> Try again
                    </button>
                  </div>
                  <p style={{ margin: 0, color: 'var(--ink-soft)' }}>{q.explanation}</p>
                </div>
              )}
            </article>
          );
        })
      )}

      {visible.length < filtered.length && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button type="button" className="btn btn-primary" onClick={() => setPageSize((n) => n + 30)}>
            Load more questions ({filtered.length - visible.length} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
