import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useWorkbook } from '../context/WorkbookContext';

export function Footer() {
  const { manifest } = useWorkbook();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-left">
          <span>
            {manifest?.disclaimer ||
              'Configuration snippets are illustrative and vary by software release; validate them in a lab or digital twin. Product facts are as announced by each vendor. Sources are checked to December 2026.'}
          </span>
          <span aria-hidden="true">·</span>
          <a href="https://www.netlify.com" target="_blank" rel="noopener noreferrer" className="netlify-credit">
            This site is powered by Netlify
            <ExternalLink size={12} />
          </a>
        </div>

        <nav className="site-footer-links" aria-label="Project links">
          <Link to="/sources#credits">Credits &amp; Licences</Link>
          <a
            href="https://github.com/Jasonzwsa/AI_Networks"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a
            href="https://github.com/Jasonzwsa/AI_Networks/blob/main/CONTRIBUTING.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Contribute
          </a>
          <a
            href="https://github.com/Jasonzwsa/AI_Networks/blob/main/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
          >
            MIT / CC BY-SA 4.0
          </a>
          <a
            href="https://github.com/Jasonzwsa/AI_Networks/blob/main/CODE_OF_CONDUCT.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Code of Conduct
          </a>
        </nav>
      </div>
    </footer>
  );
}
