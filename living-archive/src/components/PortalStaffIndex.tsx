import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {MOODS, PORTALS, type PortalId} from '../data/archiveData';

interface PortalStaffIndexProps {
  onOpenPortal: (portalId: PortalId) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function PortalStaffIndex({onOpenPortal}: PortalStaffIndexProps) {
  const [hoveredPortalId, setHoveredPortalId] = useState<PortalId>('drum-editor');

  const hoveredPortal =
    PORTALS.find((p) => p.id === hoveredPortalId) ?? PORTALS[2];
  const hoveredMood =
    MOODS.find((m) => m.id === hoveredPortal.moodId) ?? MOODS[0];

  return (
    <section
      id="portals"
      aria-labelledby="portals-heading"
      className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-center border-t hairline-border py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        {/* Scroll-Drawn Five-Line Musical Staff Prelude */}
        <div
          aria-hidden="true"
          className="mb-12 flex flex-col gap-[6px] w-full"
        >
          {[0, 1, 2, 3, 4].map((lineIdx) => (
            <motion.div
              key={lineIdx}
              initial={{scaleX: 0, opacity: 0}}
              whileInView={{scaleX: 1, opacity: 1}}
              viewport={{once: true, amount: 0.4}}
              transition={{
                duration: 0.85,
                delay: lineIdx * 0.06,
                ease: EASE_OUT_EXPO,
              }}
              className="h-px w-full origin-left bg-[var(--hairline-strong)] opacity-60"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Heading + Live Hover Archival Preview Plate */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{opacity: 0, y: 20}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.3}}
              transition={{duration: 0.7, ease: EASE_OUT_EXPO}}
            >
              <p className="font-mono-tabular text-xs text-brass">
                Chapter III · Archive Gateways
              </p>
              <h2
                id="portals-heading"
                className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink-primary sm:text-5xl"
              >
                Portals &amp; Sub-Pages
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                세부 프로젝트 이력과 도메인별 구현 문서는 하위 페이지에 위임합니다. 메인 보드에서 이어지는 네 개의 관문입니다.
              </p>

              {/* Dynamic Hover-Linked Archival Preview Plate */}
              <div className="mt-8 hidden lg:block">
                <div className="overflow-hidden border hairline-border bg-[var(--surface)]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={hoveredPortal.id}
                      initial={{opacity: 0, scale: 1.04}}
                      animate={{opacity: 1, scale: 1}}
                      exit={{opacity: 0, scale: 0.98}}
                      transition={{duration: 0.3, ease: EASE_OUT_EXPO}}
                      className="aspect-[16/10] w-full overflow-hidden"
                    >
                      <img
                        src={hoveredMood.imageSrc}
                        alt={hoveredMood.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-2.5 flex items-center justify-between font-mono-tabular text-[11px] text-ink-muted">
                  <span className="text-brass">
                    Portal {hoveredPortal.measure}
                  </span>
                  <span>{hoveredPortal.pathLabel}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Monumental Interactive Portal Rows */}
          <div className="lg:col-span-8">
            <div className="border-t hairline-border">
              {PORTALS.map((portal, idx) => {
                const isHovered = portal.id === hoveredPortalId;
                return (
                  <motion.div
                    key={portal.id}
                    initial={{opacity: 0, y: 20}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.25}}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.06,
                      ease: EASE_OUT_EXPO,
                    }}
                    onMouseEnter={() => setHoveredPortalId(portal.id)}
                    onFocus={() => setHoveredPortalId(portal.id)}
                    className={`group grid grid-cols-1 gap-4 border-b hairline-border py-7 transition-colors duration-200 sm:grid-cols-[48px_190px_1fr_auto] sm:items-baseline sm:gap-6 px-3 -mx-3 ${
                      isHovered ? 'bg-[var(--surface)]/75' : ''
                    }`}
                  >
                    <span className="font-editorial text-2xl italic leading-none text-brass">
                      {portal.measure}
                    </span>

                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenPortal(portal.id)}
                        className="cursor-pointer text-left text-xl font-medium tracking-tight text-ink-primary transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[var(--brass)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
                      >
                        {portal.title}
                      </button>
                      <p className="mt-1 font-mono-tabular text-[11px] text-ink-muted">
                        {portal.axisNote}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {portal.summaryKo}
                    </p>

                    <div className="flex items-center gap-5 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => onOpenPortal(portal.id)}
                        className="cursor-pointer text-xs text-ink-secondary underline underline-offset-4 decoration-[var(--hairline-strong)] transition-colors hover:text-ink-primary whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
                      >
                        Preview
                      </button>
                      <a
                        href={portal.href}
                        aria-label={`${portal.title} 열기 (${portal.pathLabel})`}
                        className="inline-flex items-center gap-1 font-mono-tabular text-xs text-ink-primary transition-colors hover:text-[var(--brass)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)]"
                      >
                        <span>Open</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-brass transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
