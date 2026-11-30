import {motion} from 'motion/react';
import {SITE_IDENTITY, type PortalId} from '../data/archiveData';
import type {MainSectionId} from '../lib/archiveLogic';

interface TopBarProps {
  activeSection: MainSectionId;
  onOpenPortal: (portalId: PortalId) => void;
}

const NAV_ITEMS: Array<{id: MainSectionId; label: string; href: string}> = [
  {id: 'top', label: 'Prologue', href: '#top'},
  {id: 'board', label: 'Hobby × Domain', href: '#board'},
  {id: 'moods', label: 'Six Moods', href: '#moods'},
  {id: 'portals', label: 'Portals', href: '#portals'},
];

export function TopBar({activeSection, onOpenPortal}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b hairline-border bg-[var(--canvas)]/88 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-editorial text-[22px] italic font-medium tracking-tight text-ink-primary whitespace-nowrap shrink-0 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)]"
        >
          {SITE_IDENTITY.handle}
        </a>

        {/* Zone 2: 4 concise single-line text links synced with snapped chapters */}
        <nav
          aria-label="주요 탐색"
          className="hidden md:flex items-center gap-8 text-[13px]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)] ${
                  isActive
                    ? 'text-ink-primary font-medium'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="topbar-section-underline"
                    transition={{type: 'spring', stiffness: 320, damping: 30}}
                    aria-hidden="true"
                    className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-[var(--brass)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={() => onOpenPortal('drum-editor')}
          className="cursor-pointer whitespace-nowrap shrink-0 border hairline-border-strong px-4 py-1.5 text-xs font-medium text-ink-primary transition-colors duration-150 hover:border-[var(--brass)] hover:text-[var(--brass)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)]"
        >
          Drum Editor
        </button>
      </div>
    </header>
  );
}
