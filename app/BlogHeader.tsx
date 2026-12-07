/* oxlint-disable next/no-html-link-for-pages -- Home resets the reader and the archive loads its own static app. */
import ThemeToggle from './ThemeToggle';
import ScoreView from './ScoreView';

export default function BlogHeader() {
  return (
    <header className="blog-header">
      <a className="brand" href="/" aria-label="블로그 홈">ILLEJIVIN.LOG</a>
      <section className="header-preferences" aria-label="화면 설정">
        <ScoreView />
      </section>
      <nav className="header-actions" aria-label="사이트 설정과 링크">
        <a href="/living-archive/">아카이브</a>
        <ThemeToggle />
        <a href="https://github.com/IlleJiViN" target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
    </header>
  );
}
