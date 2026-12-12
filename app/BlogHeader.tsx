/* oxlint-disable next/no-html-link-for-pages -- Home resets the reader and the archive loads its own static app. */
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export default function BlogHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="blog-header">
      <a className="brand" href="/" aria-label="블로그 홈">
        <svg viewBox="0 0 30 26" width="30" height="26" fill="currentColor" aria-hidden="true">
          <path d="M4 17 14 12 22 4M14 12 24 21" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="4" cy="17" r="3" /><circle cx="14" cy="12" r="4.5" />
          <circle cx="22" cy="4" r="3.3" /><circle cx="24" cy="21" r="3" />
        </svg>
        <strong>illejivin<em>.log</em></strong>
      </a>
      {children}
      <nav className="header-actions" aria-label="사이트 링크">
        {children && <a href="/blog/">글 목록</a>}
        <a href="/living-archive/">아카이브</a>
        <a href="https://github.com/IlleJiViN" target="_blank" rel="noreferrer">GitHub<ArrowUpRight size="1.05em" aria-hidden="true" /></a>
      </nav>
    </header>
  );
}
