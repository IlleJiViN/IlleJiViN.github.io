import {useRef} from 'react';
import {motion, useScroll, useTransform} from 'motion/react';
import {INTERSECTIONS, MOODS, type MoodId, type MoodPillar} from '../data/archiveData';

interface ScrollMoodChaptersProps {
  activeMoodId: MoodId;
  onOpenMood: (moodId: MoodId) => void;
  onLocateOnBoard: (nodeId: string) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MoodSpreadProps {
  mood: MoodPillar;
  index: number;
  isResonating: boolean;
  onOpenMood: (moodId: MoodId) => void;
  onLocateOnBoard: (nodeId: string) => void;
}

function MoodParallaxSpread({
  mood,
  index,
  isResonating,
  onOpenMood,
  onLocateOnBoard,
}: MoodSpreadProps) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const {scrollYProgress} = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });

  // Smooth inner-frame parallax glide & subtle depth shift as plate crosses viewport
  const imageY = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1.04, 1.08]);
  const textY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  const isReversed = index % 2 === 1;
  const linkedNode = INTERSECTIONS.find((n) => n.id === mood.primaryIntersectionId);

  return (
    <div
      ref={rowRef}
      id={`mood-${mood.id}`}
      className="grid grid-cols-1 items-center gap-8 py-14 lg:grid-cols-12 lg:gap-14 lg:py-20"
    >
      {/* Parallax Archival Plate */}
      <motion.div
        initial={{opacity: 0, y: 32}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.2}}
        transition={{duration: 0.75, ease: EASE_OUT_EXPO}}
        className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
      >
        <button
          type="button"
          onClick={() => onOpenMood(mood.id)}
          aria-label={`${mood.figure} ${mood.titleEn} 무드 사진 크게 보기`}
          className={`group relative block w-full cursor-pointer overflow-hidden border bg-[var(--surface)] text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)] ${
            isResonating
              ? 'border-[var(--brass)]'
              : 'hairline-border hover:border-[var(--hairline-strong)]'
          }`}
        >
          <div className="aspect-[16/10] w-full overflow-hidden">
            <motion.img
              style={{y: imageY, scale: imageScale}}
              src={mood.imageSrc}
              alt={mood.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </button>
      </motion.div>

      {/* Editorial Caption & Cross-Link Column */}
      <motion.div
        style={{y: textY}}
        initial={{opacity: 0, y: 28}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, amount: 0.25}}
        transition={{duration: 0.75, delay: 0.1, ease: EASE_OUT_EXPO}}
        className={`lg:col-span-5 ${
          isReversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'
        }`}
      >
        <div className="flex items-baseline gap-4">
          <span className="font-editorial text-5xl italic font-normal leading-none text-brass sm:text-6xl">
            {mood.index}
          </span>
          <span className="font-mono-tabular text-xs text-ink-muted">
            {mood.figure} · {mood.titleKo}
          </span>
        </div>

        <h3 className="mt-4 font-editorial text-3xl font-medium tracking-tight text-ink-primary sm:text-4xl">
          {mood.titleEn}
        </h3>

        <p className="mt-4 text-[15px] leading-[1.8] text-ink-secondary">
          {mood.caption}
        </p>

        {linkedNode && (
          <div className="mt-6 border-t hairline-border pt-4">
            <p className="font-mono-tabular text-[11px] text-ink-muted">
              Resonating Intersection · {linkedNode.coordinate}
            </p>
            <p className="mt-1 text-sm font-medium text-ink-primary">
              {linkedNode.titleKo}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs">
              <button
                type="button"
                onClick={() => onLocateOnBoard(linkedNode.id)}
                className="cursor-pointer font-medium text-ink-primary underline underline-offset-4 decoration-[var(--brass)] transition-colors hover:text-[var(--brass)] whitespace-nowrap shrink-0"
              >
                2D 아틀라스에서 위치 보기
              </button>
              <button
                type="button"
                onClick={() => onOpenMood(mood.id)}
                className="cursor-pointer text-ink-secondary transition-colors hover:text-ink-primary whitespace-nowrap shrink-0"
              >
                Full Plate
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function ScrollMoodChapters({
  activeMoodId,
  onOpenMood,
  onLocateOnBoard,
}: ScrollMoodChaptersProps) {
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const {scrollYProgress: ribbonProgress} = useScroll({
    target: ribbonRef,
    offset: ['start end', 'end start'],
  });
  const ribbonX = useTransform(ribbonProgress, [0, 1], ['4%', '-22%']);

  return (
    <section
      id="moods"
      aria-labelledby="moods-heading"
      className="min-h-[calc(100vh-3.5rem)] border-t hairline-border"
    >
      {/* Kinetic Scroll-Driven Typographic Ribbon Divider */}
      <div
        ref={ribbonRef}
        aria-hidden="true"
        className="overflow-hidden border-b hairline-border py-5 select-none"
      >
        <motion.div
          style={{x: ribbonX}}
          className="flex items-center gap-8 whitespace-nowrap font-editorial text-2xl italic text-ink-muted sm:text-3xl will-change-transform"
        >
          <span>Rhythm &amp; Audio</span>
          <span className="text-brass">·</span>
          <span>Representation &amp; Neuro-AI</span>
          <span className="text-brass">·</span>
          <span>Strategy &amp; Play</span>
          <span className="text-brass">·</span>
          <span>Audio &amp; Multimodal AI</span>
          <span className="text-brass">·</span>
          <span>Walking &amp; Off-Duty</span>
          <span className="text-brass">·</span>
          <span>Security, IR &amp; Systems</span>
          <span className="text-brass">·</span>
          <span>Agents &amp; Embodied AI</span>
        </motion.div>
      </div>

      {/* Six Moods Asymmetric Vertical Parallax Monograph */}
      <div className="mx-auto max-w-[1320px] px-6 py-20 lg:px-10 lg:py-24">
        <div className="flex flex-col gap-4 border-b hairline-border pb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-tabular text-xs text-brass">
              Chapter II · Visual Identity
            </p>
            <h2
              id="moods-heading"
              className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink-primary sm:text-5xl"
            >
              Six Moods of the Archive
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
            스크롤을 따라 펼쳐지는 여섯 개의 장면. 드럼 심벌과 바둑판, 야간의 연구실, LP 청음실, 청계천의 밤, 그리고 연필 스케치 노트가 이 아카이브의 온도를 결정합니다.
          </p>
        </div>

        <div className="divide-y divide-[var(--hairline)]">
          {MOODS.map((mood, idx) => (
            <MoodParallaxSpread
              key={mood.id}
              mood={mood}
              index={idx}
              isResonating={mood.id === activeMoodId}
              onOpenMood={onOpenMood}
              onLocateOnBoard={onLocateOnBoard}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
