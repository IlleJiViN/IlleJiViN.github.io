import {MOODS, SITE_IDENTITY, type MoodId} from '../data/archiveData';

interface OpeningStageProps {
  theme: 'dark' | 'light';
  onToggleTheme: (next: 'dark' | 'light') => void;
  onOpenMood: (moodId: MoodId) => void;
  onOpenCommandPalette: () => void;
}

const OPENING_PHOTOS = [
  {id: 'rhythm', label: 'Fig. 01 Rhythm 드럼 심벌 사진 크게 보기'},
  {id: 'strategy', label: 'Fig. 02 Strategy 바둑판 돌 사진 크게 보기'},
  {id: 'walking', label: 'Fig. 05 Walking 밤의 청계천 사진 크게 보기'},
] as const;

export function OpeningStage({
  theme,
  onToggleTheme,
  onOpenMood,
  onOpenCommandPalette,
}: OpeningStageProps) {
  return (
    <section id="top" aria-labelledby="identity-statement">
      <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-6 py-12 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-20">
        <div>
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-tabular text-xs text-ink-muted">
            <span className="text-brass">Living Digital Archive</span>
            <span aria-hidden="true">·</span>
            <span>{SITE_IDENTITY.role}</span>
          </p>

          <h1
            id="identity-statement"
            className="mt-5 text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.22] tracking-tight text-ink-primary"
          >
            <span className="block">좋아하는 것을 탐구하고,</span>
            <span className="block">궁금한 것을 구현한다.</span>
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-secondary">
            {SITE_IDENTITY.subStatement}
          </p>

          <nav aria-label="아카이브 둘러보기" className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="#board"
              className="inline-flex min-h-11 items-center gap-3 rounded-sm bg-[var(--ink-primary)] px-4 text-sm font-semibold text-[var(--canvas)] transition-colors hover:bg-[var(--brass)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)]"
            >
              Explore Hobby × Domain <span aria-hidden="true">↓</span>
            </a>
            <a
              href="#moods"
              className="inline-flex min-h-11 items-center text-sm text-ink-secondary underline decoration-[var(--hairline-strong)] underline-offset-4 transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)]"
            >
              Six Moods Gallery
            </a>
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="min-h-11 cursor-pointer font-mono-tabular text-xs text-ink-secondary transition-colors hover:text-brass focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)]"
            >
              Search · ⌘K
            </button>
          </nav>

          <div className="mt-7 grid grid-cols-1 gap-4 border-t hairline-border pt-5 sm:grid-cols-2">
            <div>
              <p className="font-mono-tabular text-xs text-brass">01 · Hobbies Axis</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Rhythm &amp; Audio · Strategy &amp; Play · Walking &amp; Off-Duty
              </p>
            </div>
            <div>
              <p className="font-mono-tabular text-xs text-brass">02 · Domains Axis</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Neuro-AI · Audio AI · Security &amp; IR · Embodied Agents
              </p>
            </div>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4">
          {OPENING_PHOTOS.map(({id, label}) => {
            const mood = MOODS.find((candidate) => candidate.id === id);
            if (!mood) return null;

            const isLead = id === 'rhythm';
            return (
              <figure key={id} className={isLead ? 'col-span-2' : 'min-w-0'}>
                <button
                  type="button"
                  aria-label={label}
                  onClick={() => onOpenMood(id)}
                  className={`block w-full cursor-pointer overflow-hidden rounded-sm border hairline-border bg-[var(--surface)] transition-colors hover:border-[var(--brass)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)] ${isLead ? 'aspect-[16/9]' : 'aspect-[16/7]'}`}
                >
                  <img
                    src={mood.imageSrc}
                    alt={mood.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
                <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span className="font-mono-tabular">{mood.figure} — {mood.titleEn}</span>
                  <span>{mood.titleKo}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      <div className="border-y hairline-border">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 py-3 lg:px-10">
          <a href="#board" className="font-mono-tabular text-xs text-ink-muted transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brass)]">
            Scroll to explore the 2D atlas
          </a>
          <div role="group" aria-label="화면 테마 선택" className="inline-flex rounded-sm border hairline-border bg-[var(--surface)] p-0.5">
            {(['dark', 'light'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={theme === option}
                onClick={() => onToggleTheme(option)}
                className={`min-h-9 cursor-pointer rounded-sm px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brass)] ${theme === option ? 'bg-[var(--ink-primary)] text-[var(--canvas)]' : 'text-ink-secondary hover:text-ink-primary'}`}
              >
                {option === 'dark' ? 'Studio' : 'Paper'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
