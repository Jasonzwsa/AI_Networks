export interface HeadingItem {
  id: string;
  text: string;
}

export interface ChapterNavSummary {
  slug: string;
  numberLabel: string;
  title: string;
  readMinutes: number;
  diagramCount: number;
  quizCount: number;
}

export interface PartSummary {
  id: string;
  index: number;
  title: string;
  chapters: ChapterNavSummary[];
}

export interface ChapterMeta {
  slug: string;
  index: number;
  numberLabel: string;
  kick: string;
  title: string;
  lead: string;
  leadHtml?: string;
  partId: string;
  partTitle: string;
  readMinutes: number;
  wordCount: number;
  diagramCount: number;
  refCount: number;
  quizCount: number;
  headings: HeadingItem[];
}

export interface ReferenceItem {
  num: number;
  label: string;
  url: string;
}

export interface DiagramData {
  id: string;
  index?: number;
  title: string;
  caption: string;
  captionHtml?: string;
  viewBox: string;
  svg: string;
  chapterSlug: string;
  chapterTitle: string;
  partId: string;
  partTitle: string;
  isHero: boolean;
  nodeCount: number;
  edgeCount: number;
}

export interface ChapterDetail extends ChapterMeta {
  bodyHtml: string;
  diagrams: DiagramData[];
  references: ReferenceItem[];
}

export interface SkillsMapEntry {
  area: string;
  chapters: { slug: string; label: string }[];
}

export interface SiteStats {
  chapters: number;
  parts: number;
  diagrams: number;
  quizQuestions: number;
  glossaryTerms: number;
  sources: number;
}

export interface Manifest {
  title: string;
  subtitle: string;
  stats: SiteStats;
  heroDiagram: DiagramData;
  checkingClaimHtml: string;
  creditsHtml: string;
  disclaimer: string;
  skillsMap: SkillsMapEntry[];
  parts: PartSummary[];
  chapters: ChapterMeta[];
}

export interface QuizQuestion {
  id: string;
  num: number;
  chapterSlug: string;
  chapterTitle: string;
  chapterNumber: string;
  partId: string;
  partTitle: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface GlossaryItem {
  id: string;
  term: string;
  letter: string;
  definition: string;
  chapterSlug: string;
  chapterRef: string;
  partTitle: string;
}

export interface SourceItem {
  id: string;
  label: string;
  url: string;
  category: 'rfc' | 'paper' | 'spec' | 'vendor' | 'press';
}

export interface SearchEntry {
  type: 'chapter' | 'glossary' | 'diagram';
  id: string;
  chapterSlug?: string;
  title: string;
  part: string;
  snippet: string;
  keywords: string;
}
