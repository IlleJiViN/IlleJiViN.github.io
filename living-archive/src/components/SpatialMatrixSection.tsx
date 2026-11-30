import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, Search} from 'lucide-react';
import {
  DOMAINS,
  HOBBIES,
  INTERSECTIONS,
  MOODS,
  PORTALS,
  type DomainId,
  type HobbyId,
  type MoodId,
  type PortalId,
} from '../data/archiveData';
import {
  buildFilterBreadcrumbTrail,
  getDefaultIntersectionForHobby,
  isIntersectionActiveByFilter,
  type BoardFilter,
} from '../lib/archiveLogic';
import {GraphicalAtlas2D} from './GraphicalAtlas2D';

interface SpatialMatrixSectionProps {
  theme: 'dark' | 'light';
  selectedNodeId: string;
  filter: BoardFilter;
  manualFocusTick?: number;
  onSelectNode: (nodeId: string) => void;
  onToggleHobby: (hobbyId: HobbyId) => void;
  onToggleDomain: (domainId: DomainId) => void;
  onApplyFilter: (nextFilter: BoardFilter) => void;
  onResetFilter: () => void;
  onOpenPortal: (portalId: PortalId) => void;
  onOpenMood: (moodId: MoodId) => void;
  onOpenCommandPalette: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function SpatialMatrixSection({
  theme,
  selectedNodeId,
  filter,
  manualFocusTick = 0,
  onSelectNode,
  onToggleHobby,
  onToggleDomain,
  onApplyFilter,
  onResetFilter,
  onOpenPortal,
  onOpenMood,
  onOpenCommandPalette,
}: SpatialMatrixSectionProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [scrollSyncEnabled, setScrollSyncEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (manualFocusTick > 0) {
      setScrollSyncEnabled(false);
    }
  }, [manualFocusTick]);
  const chapterRefs = useRef<Record<HobbyId, HTMLElement | null>>({
    'rhythm-audio': null,
    'strategy-play': null,
    'walking-offduty': null,
  });

  const selectedNode =
    INTERSECTIONS.find((n) => n.id === selectedNodeId) ?? INTERSECTIONS[1];

  const activeHobby = HOBBIES.find((h) => h.id === filter.hobbyId) ?? null;
  const activeDomain = DOMAINS.find((d) => d.id === filter.domainId) ?? null;
  const hasFilter = activeHobby !== null || activeDomain !== null;
  const breadcrumbTrail = buildFilterBreadcrumbTrail(filter, HOBBIES, DOMAINS);

  const matchingNodes = INTERSECTIONS.filter((n) =>
    isIntersectionActiveByFilter(n, filter)
  );

  // Scroll-sync: as user scrolls vertically through the 3 Hobby chapters,
  // smoothly pivot the sticky 3D Spatial Orrery onto that Hobby's signature node.
  useEffect(() => {
    if (!scrollSyncEnabled || hasFilter) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length === 0) return;
        const hobbyId = visible[0].target.getAttribute(
          'data-hobby-chapter'
        ) as HobbyId | null;
        if (!hobbyId) return;

        const defaultNode = getDefaultIntersectionForHobby(
          INTERSECTIONS,
          hobbyId
        );
        if (defaultNode) {
          onSelectNode(defaultNode.id);
        }
      },
      {
        rootMargin: '-32% 0px -42% 0px',
        threshold: [0.25, 0.55],
      }
    );

    for (const hobby of HOBBIES) {
      const el = chapterRefs.current[hobby.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [scrollSyncEnabled, hasFilter, onSelectNode]);

  const handleManualSelect = (nodeId: string) => {
    setScrollSyncEnabled(false);
    onSelectNode(nodeId);
  };

  const selectedHobby =
    HOBBIES.find((h) => h.id === selectedNode.hobbyId) ?? HOBBIES[0];
  const selectedDomain =
    DOMAINS.find((d) => d.id === selectedNode.domainId) ?? DOMAINS[0];
  const selectedMood =
    MOODS.find((m) => m.id === selectedNode.moodId) ?? MOODS[0];
  const selectedPortal =
    PORTALS.find((p) => p.id === selectedNode.portalId) ?? PORTALS[0];

  return (
    <section
      id="board"
      aria-labelledby="board-heading"
      className="mx-auto min-h-[calc(100vh-3.5rem)] max-w-[1320px] px-6 py-20 lg:px-10 lg:py-28"
    >
      {/* Chapter Header */}
      <motion.div
        initial={{opacity: 0, y: 24}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.3}}
        transition={{duration: 0.75, ease: EASE_OUT_EXPO}}
        className="flex flex-col gap-4 border-b hairline-border pb-10 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <p className="font-mono-tabular text-xs text-brass">
            Chapter I · 2D Graphical Matrix
          </p>
          <h2
            id="board-heading"
            className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink-primary sm:text-5xl"
          >
            Hobby × Domain Atlas
          </h2>
        </div>

        <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
          세 개의 취미 트랙(Hobby Tracks)과 네 개의 기술 도메인 축(Domain Axes)이 평면 위에서 교차하는 2D 그래픽 아틀라스. 노드를 클릭하거나 방향키로 이동해 교차점을 탐색합니다.
        </p>
      </motion.div>

      {/* Editorial Filter Path Breadcrumb Navigation Trail */}
      <nav
        aria-label="Atlas filter trail"
        data-testid="atlas-breadcrumb"
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b hairline-border py-3.5 text-xs"
      >
        <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tabular">
          {breadcrumbTrail.map((crumb, index) => (
            <li
              key={crumb.id}
              className="inline-flex items-center gap-2.5"
            >
              {index > 0 && (
                <span aria-hidden="true" className="text-ink-muted select-none">
                  /
                </span>
              )}
              {crumb.isCurrent ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1.5 font-medium text-ink-primary whitespace-nowrap"
                >
                  {crumb.code && (
                    <span className="text-brass">{crumb.code}</span>
                  )}
                  <span>{crumb.label}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onApplyFilter(crumb.targetFilter);
                    if (
                      crumb.targetFilter.hobbyId === null &&
                      crumb.targetFilter.domainId === null
                    ) {
                      setScrollSyncEnabled(true);
                    } else {
                      setScrollSyncEnabled(false);
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-ink-secondary underline-offset-4 transition-colors duration-150 hover:text-brass hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
                >
                  {crumb.code && (
                    <span className="text-brass">{crumb.code}</span>
                  )}
                  <span>{crumb.label}</span>
                </button>
              )}
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-[11px] text-ink-muted">
          <span>
            {matchingNodes.length} / {INTERSECTIONS.length} intersections
          </span>
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                onResetFilter();
                setScrollSyncEnabled(true);
              }}
              className="cursor-pointer text-brass underline underline-offset-4 transition-colors duration-150 hover:text-ink-primary whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
            >
              Back to All
            </button>
          )}
          <span aria-hidden="true" className="hidden sm:inline text-ink-muted/60">
            ·
          </span>
          <button
            type="button"
            data-testid="open-command-palette"
            onClick={onOpenCommandPalette}
            className="inline-flex cursor-pointer items-center gap-1.5 border hairline-border px-2.5 py-1 text-[11px] text-ink-secondary transition-colors duration-150 hover:border-[var(--brass)] hover:text-ink-primary whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
          >
            <Search className="h-3 w-3 text-brass" aria-hidden="true" />
            <span>Search</span>
            <kbd className="font-mono-tabular text-[10px] text-ink-muted">
              ⌘K
            </kbd>
          </button>
        </div>
      </nav>

      {/* Scrollytelling 2-Column Layout: Scrolling Chapters (Left) + Sticky 3D Orrery (Right) */}
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* LEFT: Vertical Scrolling Hobby Chapters & Intersection Index */}
        <div className="order-2 lg:order-1 lg:col-span-5">
          <div className="divide-y divide-[var(--hairline)]">
            {HOBBIES.map((hobby, hobbyIdx) => {
              const rowIntersections = INTERSECTIONS.filter(
                (n) => n.hobbyId === hobby.id
              );
              const isActiveRow = selectedNode.hobbyId === hobby.id;
              const isFilteredRow = filter.hobbyId === hobby.id;
              const trackLabel =
                hobbyIdx === 0
                  ? 'Acoustic Wave Track'
                  : hobbyIdx === 1
                    ? 'Architectural Rail Track'
                    : 'Cadence Horizon Track';

              return (
                <article
                  key={hobby.id}
                  ref={(el) => {
                    chapterRefs.current[hobby.id] = el;
                  }}
                  data-hobby-chapter={hobby.id}
                  className={`py-10 first:pt-2 lg:py-14 transition-opacity duration-300 ${
                    isActiveRow || hasFilter
                      ? 'opacity-100'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <motion.div
                    initial={{opacity: 0, y: 22}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.25}}
                    transition={{duration: 0.65, ease: EASE_OUT_EXPO}}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-editorial text-4xl italic leading-none text-brass">
                          {hobby.code}
                        </span>
                        <div>
                          <h3 className="text-xl font-semibold tracking-tight text-ink-primary">
                            {hobby.labelEn}
                          </h3>
                          <p className="text-xs text-ink-muted">
                            {hobby.labelKo} ·{' '}
                            <span className="font-mono-tabular text-[11px]">
                              {trackLabel}
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-pressed={isFilteredRow}
                        onClick={() => {
                          setScrollSyncEnabled(false);
                          onToggleHobby(hobby.id);
                        }}
                        className={`cursor-pointer font-mono-tabular text-[11px] whitespace-nowrap shrink-0 underline underline-offset-4 transition-colors ${
                          isFilteredRow
                            ? 'text-brass decoration-[var(--brass)]'
                            : 'text-ink-muted decoration-transparent hover:text-ink-primary hover:decoration-[var(--hairline-strong)]'
                        }`}
                      >
                        {isFilteredRow ? 'Filtered' : 'Filter Track'}
                      </button>
                    </div>

                    <p className="mt-4 text-sm leading-[1.75] text-ink-secondary">
                      {hobby.summary}
                    </p>

                    <p className="mt-3 text-xs text-ink-muted">
                      {hobby.elements.join(' · ')}
                    </p>

                    {/* 4 Spatial Nodes along this Hobby Orbit */}
                    <ul className="mt-6 divide-y divide-[var(--hairline)] border-t border-b hairline-border">
                      {rowIntersections.map((node) => {
                        const domain = DOMAINS[node.colIndex];
                        const isSelected = node.id === selectedNode.id;

                        return (
                          <li key={node.id}>
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleManualSelect(node.id)}
                              onMouseEnter={() => setHoveredNodeId(node.id)}
                              onMouseLeave={() => setHoveredNodeId(null)}
                              className={`group flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)] ${
                                isSelected
                                  ? 'text-ink-primary'
                                  : 'text-ink-secondary hover:text-ink-primary'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2.5 text-[11px] font-mono-tabular">
                                  <span
                                    className={
                                      isSelected
                                        ? 'text-brass font-medium'
                                        : 'text-ink-muted'
                                    }
                                  >
                                    {node.coordinate}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="text-ink-muted"
                                  >
                                    /
                                  </span>
                                  <span className="truncate text-ink-muted">
                                    {domain.shortEn}
                                  </span>
                                </div>
                                <p
                                  className={`mt-1 text-sm leading-snug transition-transform duration-150 ${
                                    isSelected
                                      ? 'font-medium text-ink-primary translate-x-1'
                                      : 'group-hover:translate-x-1'
                                  }`}
                                >
                                  {node.titleKo}
                                </p>
                              </div>

                              {/* Geometric Architectural Facet Indicator (replacing 2D Go stones) */}
                              <span
                                aria-hidden="true"
                                className={`h-2.5 w-2.5 shrink-0 rotate-45 border transition-all duration-200 ${
                                  isSelected
                                    ? 'scale-110 border-[var(--brass)] bg-[var(--brass)]'
                                    : 'border-[var(--hairline-strong)] bg-transparent group-hover:border-[var(--brass)]'
                                }`}
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                </article>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Sticky 3D Spatial Atlas + Domain Meridian Filters + Live Specimen Strip */}
        <div className="order-1 lg:order-2 lg:col-span-7 lg:sticky lg:top-20">
          {/* Compact Domain Meridian Filter Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {DOMAINS.map((domain) => {
                const isActive = filter.domainId === domain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    data-domain-filter={domain.id}
                    aria-pressed={isActive}
                    onClick={() => {
                      setScrollSyncEnabled(false);
                      onToggleDomain(domain.id);
                    }}
                    className={`cursor-pointer border px-2.5 py-1 text-[11px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)] ${
                      isActive
                        ? 'border-[var(--brass)] bg-[var(--brass-soft)] text-ink-primary font-medium'
                        : 'hairline-border text-ink-secondary hover:border-[var(--hairline-strong)] hover:text-ink-primary'
                    }`}
                  >
                    <span className="font-mono-tabular mr-1.5 text-brass">
                      {domain.code}
                    </span>
                    {domain.shortEn}
                  </button>
                );
              })}
            </div>

            {!scrollSyncEnabled && !hasFilter && (
              <button
                type="button"
                onClick={() => setScrollSyncEnabled(true)}
                className="cursor-pointer font-mono-tabular text-[11px] text-ink-muted underline underline-offset-4 transition-colors hover:text-ink-primary whitespace-nowrap shrink-0"
              >
                Resume scroll sync
              </button>
            )}
          </div>

          {/* Interactive 2D Graphical Hobby x Domain Matrix */}
          <GraphicalAtlas2D
            theme={theme}
            selectedNodeId={selectedNode.id}
            hoveredNodeId={hoveredNodeId}
            filter={filter}
            onSelectNode={handleManualSelect}
            onHoverNode={setHoveredNodeId}
            onToggleHobby={(hobbyId) => {
              setScrollSyncEnabled(false);
              onToggleHobby(hobbyId);
            }}
            onToggleDomain={(domainId) => {
              setScrollSyncEnabled(false);
              onToggleDomain(domainId);
            }}
          />

          {/* Live Specimen Preview Strip with Silky AnimatePresence Crossfade */}
          <div
            data-testid="specimen-panel"
            className="mt-4 border hairline-border bg-[var(--surface)]/92 p-5"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedNode.id}
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.24, ease: EASE_OUT_EXPO}}
                className="grid grid-cols-1 gap-5 sm:grid-cols-[164px_1fr] sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => onOpenMood(selectedMood.id)}
                  aria-label={`${selectedMood.figure} ${selectedMood.titleEn} 무드 사진 크게 보기`}
                  className="group block w-full cursor-pointer overflow-hidden border hairline-border bg-[var(--board-wood)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={selectedMood.imageSrc}
                      alt={selectedMood.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </div>
                </button>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular text-ink-muted">
                    <span className="text-brass font-medium">
                      {selectedNode.coordinate} · {selectedHobby.labelEn} ×{' '}
                      {selectedDomain.shortEn}
                    </span>
                    <span>{selectedNode.subtitleEn}</span>
                  </div>

                  <h3 className="mt-1.5 text-lg font-semibold leading-snug text-ink-primary">
                    {selectedNode.titleKo}
                  </h3>

                  <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
                    {selectedNode.synthesis}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t hairline-border pt-3 text-xs">
                    <span className="text-[11.5px] text-ink-muted">
                      {selectedNode.keywords.join(' · ')}
                    </span>

                    <div className="flex items-center gap-4 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenPortal(selectedPortal.id)}
                        className="cursor-pointer text-xs font-medium text-ink-primary underline underline-offset-4 decoration-[var(--brass)] transition-colors hover:text-[var(--brass)] whitespace-nowrap"
                      >
                        {selectedPortal.title} 프리뷰
                      </button>
                      <a
                        href={selectedPortal.href}
                        className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-ink-secondary transition-colors hover:text-ink-primary whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-brass"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
