import {useEffect, useState} from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  computeSectionScrollMarkers,
  type MainSectionId,
  type SectionScrollMarker,
} from '../lib/archiveLogic';

interface ArchiveScrollProgressProps {
  activeSection: MainSectionId;
}

const SECTION_IDS: MainSectionId[] = ['top', 'board', 'moods', 'portals'];
const SECTION_ORDER: Record<MainSectionId, number> = {
  top: 0,
  board: 1,
  moods: 2,
  portals: 3,
};

export function ArchiveScrollProgress({
  activeSection,
}: ArchiveScrollProgressProps) {
  const prefersReducedMotion = useReducedMotion();
  const {scrollYProgress} = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const barProgress = prefersReducedMotion ? scrollYProgress : smoothProgress;
  const tipTranslateX = useTransform(barProgress, [0, 1], ['-100%', '0%']);
  const tipOpacity = useTransform(barProgress, [0, 0.015, 1], [0, 1, 1]);

  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [markers, setMarkers] = useState<SectionScrollMarker[]>([
    {id: 'top', ratio: 0},
    {id: 'board', ratio: 0.12},
    {id: 'moods', ratio: 0.4},
    {id: 'portals', ratio: 0.96},
  ]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextPct = Math.round(Math.min(1, Math.max(0, latest)) * 100);
    setProgressPercent((prev) => (prev === nextPct ? prev : nextPct));
  });

  useEffect(() => {
    let active = true;
    const measureMarkers = () => {
      if (!active) return;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const anchors = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return el ? {id, offsetTop: el.offsetTop} : null;
      }).filter(
        (item): item is {id: MainSectionId; offsetTop: number} => item !== null
      );

      if (anchors.length > 0) {
        setMarkers(computeSectionScrollMarkers(anchors, maxScroll, 56));
      }
    };

    measureMarkers();
    const rafId = window.requestAnimationFrame(measureMarkers);
    document.fonts?.ready.then(measureMarkers);
    window.addEventListener('resize', measureMarkers, {passive: true});
    window.addEventListener('load', measureMarkers, {passive: true});
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureMarkers);
      window.removeEventListener('load', measureMarkers);
    };
  }, []);

  const activeOrder = SECTION_ORDER[activeSection];

  return (
    <div
      data-testid="archive-progress-bar"
      data-active-section={activeSection}
      role="progressbar"
      aria-label="아카이브 스크롤 진행률"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progressPercent}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] bg-[var(--hairline)]/45"
    >
      {/* Smooth Framer Motion Brass Fill */}
      <motion.div
        aria-hidden="true"
        style={{scaleX: barProgress}}
        className="h-full w-full origin-left bg-[var(--brass)] will-change-transform"
      />

      {/* Section Boundary Calibration Notches (Prologue, Board, MoodChapters, PortalIndex) */}
      {markers.map((marker) => {
        const markerOrder = SECTION_ORDER[marker.id];
        const isReached = markerOrder <= activeOrder;
        const isCurrent = marker.id === activeSection;
        if (marker.ratio <= 0.005) return null;

        return (
          <span
            key={marker.id}
            data-progress-marker={marker.id}
            aria-hidden="true"
            style={{left: `${(marker.ratio * 100).toFixed(2)}%`}}
            className={`absolute top-0 -translate-x-1/2 w-[1.5px] transition-all duration-300 ${
              isCurrent
                ? 'h-[7px] bg-[var(--brass)]'
                : isReached
                  ? 'h-[5px] bg-[var(--brass)]/75'
                  : 'h-[5px] bg-[var(--hairline-strong)]'
            }`}
          />
        );
      })}

      {/* Fine Leading Brass Reticle Point (pure GPU translateX) */}
      <motion.div
        aria-hidden="true"
        style={{x: tipTranslateX, opacity: tipOpacity}}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <span className="absolute top-[1.5px] right-0 h-[5px] w-[5px] translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brass)] ring-1 ring-[var(--canvas)]/70" />
      </motion.div>
    </div>
  );
}
