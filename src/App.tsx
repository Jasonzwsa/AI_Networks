import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkbookProvider, useWorkbook } from './context/WorkbookContext';
import { TopNav } from './components/TopNav';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { CommandPalette } from './components/CommandPalette';
import { HomePage } from './pages/HomePage';
import { SkillsMapPage } from './pages/SkillsMapPage';
import { ChapterPage } from './pages/ChapterPage';
import { DiagramsPage } from './pages/DiagramsPage';
import { QuizPage } from './pages/QuizPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { SourcesPage } from './pages/SourcesPage';
import { CalculatorsPage } from './pages/CalculatorsPage';

function AppShell() {
  const { loading, error, toast } = useWorkbook();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--mut)' }}>
        Loading AI Networks…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 40, maxWidth: 640, margin: '0 auto' }}>
        <h1>Failed to load site data</h1>
        <p style={{ color: 'var(--mut)' }}>{error}</p>
      </div>
    );
  }

  return (
    <>
      <TopNav />
      <div className="app-shell">
        <Sidebar />
        <main className="main-container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/skills" element={<SkillsMapPage />} />
            <Route path="/chapter/:slug" element={<ChapterPage />} />
            <Route path="/diagrams" element={<DiagramsPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/glossary" element={<GlossaryPage />} />
            <Route path="/sources" element={<SourcesPage />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </main>
      </div>
      <CommandPalette />
      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <WorkbookProvider>
        <AppShell />
      </WorkbookProvider>
    </BrowserRouter>
  );
}
