import {useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {CornerDownLeft, Search, X} from 'lucide-react';
import {
  DOMAINS,
  HOBBIES,
  INTERSECTIONS,
  MOODS,
  PORTALS,
} from '../data/archiveData';
import {
  buildCommandIndex,
  groupCommandEntries,
  searchCommandEntries,
  type CommandEntry,
  type CommandTarget,
} from '../lib/commandPalette';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTarget: (target: CommandTarget) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function getActionHint(entry: CommandEntry): string {
  switch (entry.kind) {
    case 'hobby':
    case 'domain':
      return 'Filter';
    case 'entry':
      return 'Jump';
    case 'mood':
    case 'portal':
      return 'Open';
  }
}

export function CommandPalette({
  isOpen,
  onClose,
  onSelectTarget,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const allEntries = useMemo(
    () => buildCommandIndex(HOBBIES, DOMAINS, INTERSECTIONS, MOODS, PORTALS),
    []
  );

  const isSearching = query.trim().length > 0;

  const filteredEntries = useMemo(
    () => searchCommandEntries(allEntries, query),
    [allEntries, query]
  );

  const groupedEntries = useMemo(
    () => groupCommandEntries(filteredEntries, isSearching),
    [filteredEntries, isSearching]
  );

  const flatVisibleEntries = useMemo(
    () => groupedEntries.flatMap((group) => group.items),
    [groupedEntries]
  );

  // Reset search & focus input whenever palette opens
  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  // Clamp active highlight whenever result count changes
  useEffect(() => {
    if (flatVisibleEntries.length === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= flatVisibleEntries.length) {
      setActiveIndex(0);
    }
  }, [flatVisibleEntries.length, activeIndex]);

  // Keep keyboard-selected item visible inside the scrollable list
  useEffect(() => {
    if (!isOpen) return;
    const el = optionRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({block: 'nearest'});
    }
  }, [activeIndex, isOpen]);

  const handleCommit = (entry: CommandEntry) => {
    onSelectTarget(entry.target);
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (flatVisibleEntries.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatVisibleEntries.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(
        (prev) =>
          (prev - 1 + flatVisibleEntries.length) % flatVisibleEntries.length
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const targetEntry = flatVisibleEntries[activeIndex];
      if (targetEntry) {
        handleCommit(targetEntry);
      }
    }
  };

  let runningIndex = 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search archive command palette"
          data-testid="command-palette"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.16}}
          onClick={onClose}
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/72 px-4 pt-[11vh] pb-8 backdrop-blur-sm"
        >
          <motion.div
            initial={{opacity: 0, y: 14, scale: 0.985}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.99}}
            transition={{duration: 0.22, ease: EASE_OUT_EXPO}}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[74vh] w-full max-w-2xl flex-col overflow-hidden border hairline-border-strong bg-[var(--canvas)] shadow-2xl"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b hairline-border px-5 py-4">
              <Search
                className="h-4 w-4 shrink-0 text-brass"
                aria-hidden="true"
              />
              <label htmlFor="archive-command-input" className="sr-only">
                Search hobbies, domains, or archival entries
              </label>
              <input
                ref={inputRef}
                id="archive-command-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search hobbies, domains, coordinates (01 × B), or titles..."
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="cursor-pointer font-mono-tabular text-[11px] text-ink-muted transition-colors hover:text-ink-primary whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border hairline-border text-ink-secondary transition-colors hover:border-[var(--brass)] hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Results List */}
            <div
              role="listbox"
              aria-label="Archive search results"
              className="flex-1 overflow-y-auto divide-y divide-[var(--hairline)]"
            >
              {flatVisibleEntries.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="font-editorial text-xl italic text-ink-primary">
                    No matching entries
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">
                    “{query.trim()}”에 해당하는 취미, 도메인 또는 아카이브 항목이 없습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveIndex(0);
                      inputRef.current?.focus();
                    }}
                    className="mt-5 cursor-pointer border border-[var(--brass)] px-4 py-1.5 font-mono-tabular text-xs text-ink-primary transition-colors hover:bg-[var(--brass-soft)]"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                groupedEntries.map((group) => (
                  <div key={group.kind} className="py-2">
                    <div className="flex items-center justify-between px-5 py-2 font-mono-tabular text-[10.5px] uppercase tracking-wider text-ink-muted">
                      <span>{group.label}</span>
                      <span>{group.items.length}</span>
                    </div>

                    <div>
                      {group.items.map((entry) => {
                        const itemIndex = runningIndex;
                        runningIndex += 1;
                        const isActive = itemIndex === activeIndex;

                        return (
                          <button
                            key={entry.id}
                            ref={(el) => {
                              optionRefs.current[itemIndex] = el;
                            }}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(itemIndex)}
                            onClick={() => handleCommit(entry)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-2.5 text-left transition-colors duration-100 ${
                              isActive
                                ? 'bg-[var(--brass-soft)] text-ink-primary'
                                : 'text-ink-secondary hover:bg-[var(--surface)]'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-2.5">
                                <span
                                  className={`font-mono-tabular text-[11px] shrink-0 ${
                                    isActive
                                      ? 'font-medium text-brass'
                                      : 'text-ink-muted'
                                  }`}
                                >
                                  {entry.code}
                                </span>
                                <span className="truncate text-sm font-medium text-ink-primary">
                                  {entry.title}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate pl-0 text-[11.5px] text-ink-muted">
                                {entry.subtitle}
                                {entry.meta ? ` · ${entry.meta}` : ''}
                              </p>
                            </div>

                            <span
                              className={`inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[11px] transition-opacity ${
                                isActive
                                  ? 'text-brass opacity-100'
                                  : 'text-ink-muted opacity-0'
                              }`}
                            >
                              <span>{getActionHint(entry)}</span>
                              <CornerDownLeft
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quiet Editorial Keyboard Legend Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t hairline-border bg-[var(--surface)]/80 px-5 py-2.5 font-mono-tabular text-[11px] text-ink-muted">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span aria-hidden="true">·</span>
                <span>↵ Jump</span>
                <span aria-hidden="true">·</span>
                <span>Esc Close</span>
              </div>
              <span>
                {flatVisibleEntries.length} / {allEntries.length} indexed
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
