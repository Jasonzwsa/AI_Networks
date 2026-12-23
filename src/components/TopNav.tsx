import { NavLink, Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Network,
  HelpCircle,
  BookMarked,
  Library,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: BookOpen, end: true },
  { to: '/skills', label: 'Skills Map', icon: Compass },
  { to: '/diagrams', label: 'Diagrams', icon: Network },
  { to: '/quiz', label: 'Quiz', icon: HelpCircle },
  { to: '/glossary', label: 'Glossary', icon: BookMarked },
  { to: '/sources', label: 'Sources', icon: Library },
];

export function TopNav() {
  const { manifest, theme, toggleTheme, readChapters, sidebarOpen, setSidebarOpen, setSearchOpen } = useWorkbook();
  const totalChapters = manifest?.stats.chapters ?? 71;
  const readCount = readChapters.size;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <Link to="/" className="brand-link" onClick={() => setSidebarOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <Network size={18} strokeWidth={2.4} />
          </span>
          <span>AI Networks</span>
        </Link>
      </div>

      <nav className="topnav-links" aria-label="Primary sections">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `topnav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={15} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="topbar-right">
        <button
          type="button"
          className="search-trigger"
          onClick={() => setSearchOpen(true)}
          aria-label="Search site (Ctrl+K)"
        >
          <Search size={15} />
          <span className="search-label">Search…</span>
          <span className="kbd">Ctrl K</span>
        </button>

        <div className="progress-pill" title={`${readCount} of ${totalChapters} chapters completed`}>
          <CheckCircle2 size={14} color="var(--good)" />
          <span>
            {readCount}/{totalChapters}
          </span>
        </div>

        <div className="theme-switch" role="group" aria-label="Color theme">
          <button
            type="button"
            className={`theme-switch-btn${theme === 'light' ? ' active' : ''}`}
            onClick={() => theme !== 'light' && toggleTheme()}
            aria-pressed={theme === 'light'}
            title="Light mode"
          >
            <Sun size={14} />
            <span className="theme-label">Light</span>
          </button>
          <button
            type="button"
            className={`theme-switch-btn${theme === 'dark' ? ' active' : ''}`}
            onClick={() => theme !== 'dark' && toggleTheme()}
            aria-pressed={theme === 'dark'}
            title="Dark mode"
          >
            <Moon size={14} />
            <span className="theme-label">Dark</span>
          </button>
        </div>
      </div>
    </header>
  );
}
