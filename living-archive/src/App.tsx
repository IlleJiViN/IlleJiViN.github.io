import {useCallback, useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {
  DEFAULT_NODE_ID,
  INTERSECTIONS,
  SITE_IDENTITY,
  type DomainId,
  type HobbyId,
  type MoodId,
  type PortalId,
} from './data/archiveData';
import {
  getActiveSectionByScroll,
  resolveSelectionAfterFilter,
  type BoardFilter,
  type MainSectionId,
} from './lib/archiveLogic';
import {ArchiveScrollProgress} from './components/ArchiveScrollProgress';
import {TopBar} from './components/TopBar';
import {OpeningStage} from './components/OpeningStage';
import {SpatialMatrixSection} from './components/SpatialMatrixSection';
import {ScrollMoodChapters} from './components/ScrollMoodChapters';
import {PortalStaffIndex} from './components/PortalStaffIndex';
import {MoodLightbox, PortalPreviewSheet} from './components/OverlaySheets';
import {CommandPalette} from './components/CommandPalette';
import type {CommandTarget} from './lib/commandPalette';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(DEFAULT_NODE_ID);
  const [filter, setFilter] = useState<BoardFilter>({
    hobbyId: null,
    domainId: null,
  });
  const [activeLightboxMood, setActiveLightboxMood] = useState<MoodId | null>(
    null
  );
  const [activePortalSheet, setActivePortalSheet] = useState<PortalId | null>(
    null
  );
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [manualFocusTick, setManualFocusTick] = useState(0);
  const [activeSection, setActiveSection] = useState<MainSectionId>('top');

  // Global Cmd+K / Ctrl+K shortcut to toggle the searchable command palette
  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  useEffect(() => {
    const sectionIds: MainSectionId[] = ['top', 'board', 'moods', 'portals'];
    const updateActiveSection = () => {
      const anchors = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? {id, offsetTop: el.offsetTop} : null;
        })
        .filter((item): item is {id: MainSectionId; offsetTop: number} => item !== null);
      setActiveSection(getActiveSectionByScroll(window.scrollY, anchors, 110));
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, {passive: true});
    window.addEventListener('resize', updateActiveSection, {passive: true});
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const selectedNode =
    INTERSECTIONS.find((node) => node.id === selectedNodeId) ?? INTERSECTIONS[1];

  const handleToggleHobby = useCallback((hobbyId: HobbyId) => {
    setFilter((prev) => {
      const nextFilter: BoardFilter = {
        ...prev,
        hobbyId: prev.hobbyId === hobbyId ? null : hobbyId,
      };
      setSelectedNodeId((current) =>
        resolveSelectionAfterFilter(INTERSECTIONS, current, nextFilter)
      );
      return nextFilter;
    });
  }, []);

  const handleToggleDomain = useCallback((domainId: DomainId) => {
    setFilter((prev) => {
      const nextFilter: BoardFilter = {
        ...prev,
        domainId: prev.domainId === domainId ? null : domainId,
      };
      setSelectedNodeId((current) =>
        resolveSelectionAfterFilter(INTERSECTIONS, current, nextFilter)
      );
      return nextFilter;
    });
  }, []);

  const handleApplyFilter = useCallback((nextFilter: BoardFilter) => {
    setFilter(nextFilter);
    setSelectedNodeId((current) =>
      resolveSelectionAfterFilter(INTERSECTIONS, current, nextFilter)
    );
  }, []);

  const handleResetFilter = useCallback(() => {
    setFilter({hobbyId: null, domainId: null});
  }, []);

  const handleLocateOnBoard = useCallback((nodeId: string) => {
    setActiveLightboxMood(null);
    setActivePortalSheet(null);
    setFilter({hobbyId: null, domainId: null});
    setSelectedNodeId(nodeId);
    setManualFocusTick((tick) => tick + 1);
    document
      .getElementById('board')
      ?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }, []);

  const handleCommandSelect = useCallback(
    (target: CommandTarget) => {
      if (target.type === 'entry') {
        handleLocateOnBoard(target.nodeId);
        return;
      }

      if (target.type === 'hobby') {
        setActiveLightboxMood(null);
        setActivePortalSheet(null);
        setManualFocusTick((tick) => tick + 1);
        handleApplyFilter({hobbyId: target.hobbyId, domainId: null});
        document
          .getElementById('board')
          ?.scrollIntoView({behavior: 'smooth', block: 'start'});
        return;
      }

      if (target.type === 'domain') {
        setActiveLightboxMood(null);
        setActivePortalSheet(null);
        setManualFocusTick((tick) => tick + 1);
        handleApplyFilter({hobbyId: null, domainId: target.domainId});
        document
          .getElementById('board')
          ?.scrollIntoView({behavior: 'smooth', block: 'start'});
        return;
      }

      if (target.type === 'mood') {
        setActivePortalSheet(null);
        setActiveLightboxMood(target.moodId);
        return;
      }

      if (target.type === 'portal') {
        setActiveLightboxMood(null);
        setActivePortalSheet(target.portalId);
      }
    },
    [handleApplyFilter, handleLocateOnBoard]
  );

  return (
    <div className="relative min-h-screen bg-[var(--canvas)] text-ink-primary">
      <ArchiveScrollProgress activeSection={activeSection} />

      <TopBar
        activeSection={activeSection}
        onOpenPortal={setActivePortalSheet}
      />

      <main className="relative z-10">
        {/* Prologue: Full-Viewport Parallax Editorial Stage */}
        <OpeningStage
          theme={theme}
          onToggleTheme={setTheme}
          onOpenMood={setActiveLightboxMood}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        {/* Chapter I: Vertical Scrollytelling Hobby x Domain 2D Graphical Atlas */}
        <SpatialMatrixSection
          theme={theme}
          selectedNodeId={selectedNode.id}
          filter={filter}
          manualFocusTick={manualFocusTick}
          onSelectNode={setSelectedNodeId}
          onToggleHobby={handleToggleHobby}
          onToggleDomain={handleToggleDomain}
          onApplyFilter={handleApplyFilter}
          onResetFilter={handleResetFilter}
          onOpenPortal={setActivePortalSheet}
          onOpenMood={setActiveLightboxMood}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        {/* Chapter II: Vertical Parallax Six Moods Monograph */}
        <ScrollMoodChapters
          activeMoodId={selectedNode.moodId}
          onOpenMood={setActiveLightboxMood}
          onLocateOnBoard={handleLocateOnBoard}
        />

        {/* Chapter III: Scroll-Drawn Musical Staff & Sub-Page Portals */}
        <PortalStaffIndex onOpenPortal={setActivePortalSheet} />
      </main>

      {/* Sculptural Closing Colophon */}
      <footer className="relative z-10 border-t hairline-border py-16 lg:py-20">
        <motion.div
          initial={{opacity: 0, y: 20}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.4}}
          transition={{duration: 0.75, ease: EASE_OUT_EXPO}}
          className="mx-auto max-w-[1320px] px-6 lg:px-10"
        >
          <p className="font-editorial text-3xl italic font-normal text-ink-primary sm:text-4xl">
            {SITE_IDENTITY.statement}
          </p>
          <div className="mt-8 flex flex-col gap-3 border-t hairline-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-mono-tabular text-ink-primary">
                {SITE_IDENTITY.handle}
              </span>
              <span aria-hidden="true">·</span>
              <span>{SITE_IDENTITY.role}</span>
            </div>
            <a
              href={SITE_IDENTITY.baseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono-tabular text-ink-secondary transition-colors hover:text-ink-primary whitespace-nowrap shrink-0"
            >
              <span>illejivin.github.io</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-brass"
                aria-hidden="true"
              />
            </a>
          </div>
        </motion.div>
      </footer>

      {/* Animated Accessible Overlays */}
      <MoodLightbox
        moodId={activeLightboxMood}
        onClose={() => setActiveLightboxMood(null)}
        onLocateOnBoard={handleLocateOnBoard}
      />
      <PortalPreviewSheet
        portalId={activePortalSheet}
        onClose={() => setActivePortalSheet(null)}
        onLocateOnBoard={handleLocateOnBoard}
      />
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTarget={handleCommandSelect}
      />
    </div>
  );
}
