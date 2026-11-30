import {useEffect} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, X} from 'lucide-react';
import {
  INTERSECTIONS,
  MOODS,
  PORTALS,
  type MoodId,
  type PortalId,
} from '../data/archiveData';
import {
  getIntersectionsForMood,
  getIntersectionsForPortal,
} from '../lib/archiveLogic';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MoodLightboxProps {
  moodId: MoodId | null;
  onClose: () => void;
  onLocateOnBoard: (nodeId: string) => void;
}

export function MoodLightbox({
  moodId,
  onClose,
  onLocateOnBoard,
}: MoodLightboxProps) {
  useEffect(() => {
    if (!moodId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moodId, onClose]);

  const mood = moodId ? MOODS.find((m) => m.id === moodId) ?? null : null;
  const linkedNodes = mood ? getIntersectionsForMood(INTERSECTIONS, mood.id) : [];

  return (
    <AnimatePresence>
      {mood && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mood-lightbox-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 sm:p-8 backdrop-blur-sm"
        >
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.97}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            transition={{duration: 0.28, ease: EASE_OUT_EXPO}}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl border hairline-border-strong bg-[var(--canvas)] p-5 sm:p-7"
          >
            <div className="flex items-center justify-between gap-4 border-b hairline-border pb-3">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono-tabular text-xs text-brass">
                  {mood.figure}
                </span>
                <h3
                  id="mood-lightbox-title"
                  className="font-editorial text-2xl font-medium text-ink-primary"
                >
                  {mood.titleEn} · {mood.titleKo}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="무드 뷰어 닫기"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border hairline-border text-ink-secondary transition-colors hover:border-[var(--brass)] hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 aspect-[4/3] w-full overflow-hidden border hairline-border bg-[var(--surface)]">
              <img
                src={mood.imageSrc}
                alt={mood.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {mood.caption}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span className="font-mono-tabular">Linked Intersections:</span>
                  {linkedNodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onLocateOnBoard(node.id)}
                      className="cursor-pointer font-mono-tabular text-ink-primary underline underline-offset-4 decoration-[var(--brass)] transition-colors hover:text-[var(--brass)]"
                    >
                      {node.coordinate}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLocateOnBoard(mood.primaryIntersectionId)}
                className="cursor-pointer border border-[var(--brass)] px-4 py-2 text-xs font-medium text-ink-primary transition-colors hover:bg-[var(--brass-soft)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
              >
                Locate in 2D Atlas
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface PortalPreviewSheetProps {
  portalId: PortalId | null;
  onClose: () => void;
  onLocateOnBoard: (nodeId: string) => void;
}

export function PortalPreviewSheet({
  portalId,
  onClose,
  onLocateOnBoard,
}: PortalPreviewSheetProps) {
  useEffect(() => {
    if (!portalId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [portalId, onClose]);

  const portal = portalId
    ? PORTALS.find((p) => p.id === portalId) ?? null
    : null;
  const mood = portal
    ? MOODS.find((m) => m.id === portal.moodId) ?? MOODS[0]
    : MOODS[0];
  const linkedNodes = portal
    ? getIntersectionsForPortal(INTERSECTIONS, portal.id)
    : [];

  return (
    <AnimatePresence>
      {portal && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-sheet-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 sm:p-8 backdrop-blur-sm"
        >
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.97}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            transition={{duration: 0.28, ease: EASE_OUT_EXPO}}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border hairline-border-strong bg-[var(--canvas)] p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b hairline-border pb-4">
              <div>
                <span className="font-mono-tabular text-xs text-brass">
                  Portal {portal.measure} · {portal.pathLabel}
                </span>
                <h3
                  id="portal-sheet-title"
                  className="mt-1 font-editorial text-3xl font-medium text-ink-primary"
                >
                  {portal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="포털 프리뷰 닫기"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border hairline-border text-ink-secondary transition-colors hover:border-[var(--brass)] hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 aspect-[16/9] w-full overflow-hidden border hairline-border bg-[var(--surface)]">
              <img
                src={mood.imageSrc}
                alt={mood.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink-primary">
              {portal.summaryKo}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {portal.previewNote}
            </p>

            <div className="mt-5 border-t hairline-border pt-4">
              <p className="font-mono-tabular text-[11px] text-ink-muted">
                Connected Archive Intersections
              </p>
              <ul className="mt-2.5 divide-y divide-[var(--hairline)]">
                {linkedNodes.map((node) => (
                  <li key={node.id} className="py-2">
                    <button
                      type="button"
                      onClick={() => onLocateOnBoard(node.id)}
                      className="flex w-full cursor-pointer items-baseline justify-between gap-4 text-left text-xs transition-colors hover:text-[var(--brass)]"
                    >
                      <span className="text-ink-primary">{node.titleKo}</span>
                      <span className="font-mono-tabular text-brass whitespace-nowrap shrink-0">
                        {node.coordinate}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t hairline-border pt-4">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer px-3 py-2 text-xs text-ink-secondary transition-colors hover:text-ink-primary"
              >
                Close
              </button>
              <a
                href={portal.href}
                onClick={onClose}
                className="inline-flex items-center gap-2 border border-[var(--brass)] bg-[var(--brass-soft)] px-4 py-2 text-xs font-medium text-ink-primary transition-colors hover:bg-[var(--brass)] hover:text-[var(--canvas)] whitespace-nowrap shrink-0"
              >
                <span>Open {portal.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
