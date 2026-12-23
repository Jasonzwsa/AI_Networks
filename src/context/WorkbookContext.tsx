import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AuditReport,
  ChapterDetail,
  DiagramData,
  GlossaryItem,
  Manifest,
  QuizQuestion,
  SearchEntry,
  SourceItem,
} from '../types';

type Theme = 'light' | 'dark';

interface WorkbookContextValue {
  manifest: Manifest | null;
  loading: boolean;
  error: string | null;
  theme: Theme;
  toggleTheme: () => void;
  readChapters: Set<string>;
  toggleRead: (slug: string) => void;
  markRead: (slug: string) => void;
  bookmarks: Set<string>;
  toggleBookmark: (slug: string) => void;
  lastChapter: string | null;
  setLastChapter: (slug: string) => void;
  quizAnswers: Record<string, number>;
  answerQuiz: (id: string, optionIdx: number) => void;
  clearQuizAnswer: (id: string) => void;
  resetAllQuiz: () => void;
  flaggedQuiz: Set<string>;
  toggleFlagQuiz: (id: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  loadChapter: (slug: string) => Promise<ChapterDetail>;
  loadQuiz: () => Promise<QuizQuestion[]>;
  loadGlossary: () => Promise<GlossaryItem[]>;
  loadDiagrams: () => Promise<DiagramData[]>;
  loadSources: () => Promise<SourceItem[]>;
  loadSearchIndex: () => Promise<SearchEntry[]>;
  loadAudit: () => Promise<AuditReport>;
}

const WorkbookContext = createContext<WorkbookContextValue | null>(null);

const LS_READ = 'ainet_read_v1';
const LS_BOOKMARKS = 'ainet_bookmarks_v1';
const LS_QUIZ = 'ainet_quiz_v1';
const LS_FLAGGED = 'ainet_quiz_flagged_v1';
const LS_LAST = 'ainet_last_ch_v1';
const LS_THEME = 'ainet_theme';

function loadSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : Object.keys(parsed));
  } catch {
    return new Set();
  }
}

function loadRecord(key: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function WorkbookProvider({ children }: { children: React.ReactNode }) {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [theme, setTheme] = useState<Theme>(() => {
    const attr = document.documentElement.dataset.theme;
    return attr === 'dark' ? 'dark' : 'light';
  });

  const [readChapters, setReadChapters] = useState<Set<string>>(() => loadSet(LS_READ));
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => loadSet(LS_BOOKMARKS));
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() => loadRecord(LS_QUIZ));
  const [flaggedQuiz, setFlaggedQuiz] = useState<Set<string>>(() => loadSet(LS_FLAGGED));
  const [lastChapter, setLastChapterState] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LS_LAST);
    } catch {
      return null;
    }
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // In-memory data caches
  const chapterCache = useRef<Map<string, ChapterDetail>>(new Map());
  const quizCache = useRef<QuizQuestion[] | null>(null);
  const glossaryCache = useRef<GlossaryItem[] | null>(null);
  const diagramsCache = useRef<DiagramData[] | null>(null);
  const sourcesCache = useRef<SourceItem[] | null>(null);
  const searchCache = useRef<SearchEntry[] | null>(null);
  const auditCache = useRef<AuditReport | null>(null);

  useEffect(() => {
    fetch('/data/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Manifest) => {
        setManifest(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(String(err));
        setLoading(false);
      });
  }, []);

  // Global keyboard shortcuts: Ctrl/Cmd+K or '/' to open search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isInput && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(LS_THEME, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleRead = useCallback((slug: string) => {
    setReadChapters((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      try {
        localStorage.setItem(LS_READ, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const markRead = useCallback((slug: string) => {
    setReadChapters((prev) => {
      if (prev.has(slug)) return prev;
      const next = new Set(prev);
      next.add(slug);
      try {
        localStorage.setItem(LS_READ, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleBookmark = useCallback(
    (slug: string) => {
      setBookmarks((prev) => {
        const next = new Set(prev);
        const added = !next.has(slug);
        if (added) next.add(slug);
        else next.delete(slug);
        try {
          localStorage.setItem(LS_BOOKMARKS, JSON.stringify([...next]));
        } catch {
          // ignore
        }
        showToast(added ? 'Chapter bookmarked' : 'Bookmark removed');
        return next;
      });
    },
    [showToast],
  );

  const setLastChapter = useCallback((slug: string) => {
    setLastChapterState(slug);
    try {
      localStorage.setItem(LS_LAST, slug);
    } catch {
      // ignore
    }
  }, []);

  const answerQuiz = useCallback((id: string, optionIdx: number) => {
    setQuizAnswers((prev) => {
      const next = { ...prev, [id]: optionIdx };
      try {
        localStorage.setItem(LS_QUIZ, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearQuizAnswer = useCallback((id: string) => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      delete next[id];
      try {
        localStorage.setItem(LS_QUIZ, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetAllQuiz = useCallback(() => {
    setQuizAnswers({});
    try {
      localStorage.removeItem(LS_QUIZ);
    } catch {
      // ignore
    }
    showToast('All quiz answers reset');
  }, [showToast]);

  const toggleFlagQuiz = useCallback((id: string) => {
    setFlaggedQuiz((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(LS_FLAGGED, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const loadChapter = useCallback(async (slug: string): Promise<ChapterDetail> => {
    const cached = chapterCache.current.get(slug);
    if (cached) return cached;
    const res = await fetch(`/data/chapters/${slug}.json`);
    if (!res.ok) throw new Error(`Chapter "${slug}" not found`);
    const data: ChapterDetail = await res.json();
    chapterCache.current.set(slug, data);
    return data;
  }, []);

  const loadQuiz = useCallback(async (): Promise<QuizQuestion[]> => {
    if (quizCache.current) return quizCache.current;
    const res = await fetch('/data/quiz.json');
    const data: QuizQuestion[] = await res.json();
    quizCache.current = data;
    return data;
  }, []);

  const loadGlossary = useCallback(async (): Promise<GlossaryItem[]> => {
    if (glossaryCache.current) return glossaryCache.current;
    const res = await fetch('/data/glossary.json');
    const data: GlossaryItem[] = await res.json();
    glossaryCache.current = data;
    return data;
  }, []);

  const loadDiagrams = useCallback(async (): Promise<DiagramData[]> => {
    if (diagramsCache.current) return diagramsCache.current;
    const res = await fetch('/data/diagrams.json');
    const data: DiagramData[] = await res.json();
    diagramsCache.current = data;
    return data;
  }, []);

  const loadSources = useCallback(async (): Promise<SourceItem[]> => {
    if (sourcesCache.current) return sourcesCache.current;
    const res = await fetch('/data/sources.json');
    const data: SourceItem[] = await res.json();
    sourcesCache.current = data;
    return data;
  }, []);

  const loadSearchIndex = useCallback(async (): Promise<SearchEntry[]> => {
    if (searchCache.current) return searchCache.current;
    const res = await fetch('/data/search-index.json');
    const data: SearchEntry[] = await res.json();
    searchCache.current = data;
    return data;
  }, []);

  const loadAudit = useCallback(async (): Promise<AuditReport> => {
    if (auditCache.current) return auditCache.current;
    const res = await fetch('/data/audit.json');
    const data: AuditReport = await res.json();
    auditCache.current = data;
    return data;
  }, []);

  const value = useMemo<WorkbookContextValue>(
    () => ({
      manifest,
      loading,
      error,
      theme,
      toggleTheme,
      readChapters,
      toggleRead,
      markRead,
      bookmarks,
      toggleBookmark,
      lastChapter,
      setLastChapter,
      quizAnswers,
      answerQuiz,
      clearQuizAnswer,
      resetAllQuiz,
      flaggedQuiz,
      toggleFlagQuiz,
      sidebarOpen,
      setSidebarOpen,
      searchOpen,
      setSearchOpen,
      toast,
      showToast,
      loadChapter,
      loadQuiz,
      loadGlossary,
      loadDiagrams,
      loadSources,
      loadSearchIndex,
      loadAudit,
    }),
    [
      manifest,
      loading,
      error,
      theme,
      toggleTheme,
      readChapters,
      toggleRead,
      markRead,
      bookmarks,
      toggleBookmark,
      lastChapter,
      setLastChapter,
      quizAnswers,
      answerQuiz,
      clearQuizAnswer,
      resetAllQuiz,
      flaggedQuiz,
      toggleFlagQuiz,
      sidebarOpen,
      searchOpen,
      toast,
      showToast,
      loadChapter,
      loadQuiz,
      loadGlossary,
      loadDiagrams,
      loadSources,
      loadSearchIndex,
      loadAudit,
    ],
  );

  return <WorkbookContext.Provider value={value}>{children}</WorkbookContext.Provider>;
}

export function useWorkbook() {
  const ctx = useContext(WorkbookContext);
  if (!ctx) throw new Error('useWorkbook must be used inside WorkbookProvider');
  return ctx;
}
