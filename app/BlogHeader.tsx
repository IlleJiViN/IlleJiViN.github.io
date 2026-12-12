/* oxlint-disable next/no-html-link-for-pages -- Home resets the reader and the archive loads its own static app. */
export default function BlogHeader({ showPostsLink = false }: { showPostsLink?: boolean }) {
  return (
    <header className="blog-header">
      <a className="brand" href="/" aria-label="블로그 홈">ILLEJIVIN.LOG</a>
      <nav className="header-actions" aria-label="사이트 링크">
        {showPostsLink && <a href="/blog/">글 목록</a>}
        <a href="/living-archive/">아카이브</a>
        <a href="https://github.com/IlleJiViN" target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
    </header>
  );
}
