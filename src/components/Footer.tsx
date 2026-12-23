import { ExternalLink } from 'lucide-react';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-left">
          <span>Open-source, vendor-neutral AI networking reference.</span>
          <span aria-hidden="true">·</span>
          <a href="https://www.netlify.com" target="_blank" rel="noopener noreferrer" className="netlify-credit">
            This site is powered by Netlify
            <ExternalLink size={12} />
          </a>
        </div>

        <nav className="site-footer-links" aria-label="Project links">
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
