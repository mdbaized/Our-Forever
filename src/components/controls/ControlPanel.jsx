
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  CAMERA_MODES,
  CHAPTERS,
} from '../../data/sceneConfig';

import { useExperienceStore } from '../../store/experienceStore';
import { cn } from '../../utils/cn';

export function ControlPanel() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Zustand States
  const currentChapter = useExperienceStore(
    (s) => s.currentChapter
  );

  const isPlaying = useExperienceStore(
    (s) => s.isPlaying
  );

  const cameraMode = useExperienceStore(
    (s) => s.cameraMode
  );

  const musicEnabled = useExperienceStore(
    (s) => s.musicEnabled
  );

  const automaticProgression = useExperienceStore(
    (s) => s.automaticProgression
  );

  // Zustand Actions
  const nextChapter = useExperienceStore(
    (s) => s.nextChapter
  );

  const previousChapter = useExperienceStore(
    (s) => s.previousChapter
  );

  const setCurrentChapter = useExperienceStore(
    (s) => s.setCurrentChapter
  );

  const togglePlayPause = useExperienceStore(
    (s) => s.togglePlayPause
  );

  const setCameraMode = useExperienceStore(
    (s) => s.setCameraMode
  );

  const toggleMusic = useExperienceStore(
    (s) => s.toggleMusic
  );

  const toggleAutomaticProgression = useExperienceStore(
    (s) => s.toggleAutomaticProgression
  );

  const isFirst = currentChapter === 0;
  const isLast = currentChapter === CHAPTERS.length - 1;

  // Shared icon button style
  const buttonClass = `
    flex h-11 w-11 shrink-0
    touch-manipulation
    items-center justify-center
    rounded-full
    text-ivory/80
    transition-colors duration-300
    hover:text-champagne-soft
    active:scale-95
    disabled:cursor-not-allowed
    disabled:opacity-30
  `;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        fixed bottom-0 left-0 right-0
        z-30
        flex w-full
        flex-col
        items-center justify-end
        pointer-events-none
      "
      style={{
        paddingBottom: 'calc(12px + var(--safe-bottom))',
        paddingLeft: 'calc(8px + var(--safe-left))',
        paddingRight: 'calc(8px + var(--safe-right))',
      }}
    >

      {/* SETTINGS PANEL */}

      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            key="control-settings"
            id="experience-settings-panel"
            initial={{
              opacity: 0,
              y: 12,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 8,
              scale: 0.98,
            }}
            transition={{
              duration: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              luxury-panel
              pointer-events-auto
              luxury-scroll
              mb-3
              max-w-sm
              overflow-y-auto
              overscroll-contain
              rounded-(--radius-panel)
              p-4
            "
            style={{
              width: 'min(384px, calc(100vw - 16px - var(--safe-left) - var(--safe-right)))',
              maxHeight: 'calc(100dvh - 120px - var(--safe-top) - var(--safe-bottom))',
            }}
            role="region"
            aria-label="Experience Controls"
          >
            <div className="flex flex-col gap-4">

              {/* CAMERA MODE */}

              <div className="flex flex-col gap-2">
                <span
                  className="
                    text-[10px]
                    uppercase
                    tracking-[0.28em]
                    text-(--color-champagne-gold)
                  "
                >
                  Camera Mode
                </span>

                <div
                  className="grid grid-cols-3 gap-2"
                  role="group"
                  aria-label="Camera mode"
                >
                  {CAMERA_MODES.map((mode) => {
                    const active = cameraMode === mode.id;

                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setCameraMode(mode.id)}
                        aria-pressed={active}
                        className={cn(
                          `
                            flex min-h-11
                            items-center justify-center
                            rounded-(--radius-panel)
                            border
                            px-1.5 sm:px-2
                            py-2
                            text-[9px]
                            sm:text-[10px]
                            leading-tight
                            uppercase
                            tracking-[0.08em] sm:tracking-[0.12em]
                            transition-colors
                            touch-manipulation
                          `,
                          active
                            ? `
                              border-(--color-champagne-gold)/80
                              bg-[rgba(214,185,132,0.14)]
                              text-champagne-soft
                            `
                            : `
                              border-(--color-gold-hairline)
                              text-(--color-muted-ivory)
                              hover:text-ivory
                            `
                        )}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="gold-divider" />

              {/* EXPERIENCE SETTINGS */}

              <div className="grid grid-cols-2 gap-2">

                {/* AUTOMATIC PROGRESSION */}

                <button
                  type="button"
                  onClick={toggleAutomaticProgression}
                  aria-pressed={automaticProgression}
                  className={cn(
                    `
                      flex min-h-11
                      touch-manipulation
                      items-center justify-between
                      gap-2
                      rounded-(--radius-panel)
                      border px-3
                      text-[10px]
                      uppercase tracking-[0.12em]
                      transition-colors
                    `,
                    automaticProgression
                      ? `
                        border-(--color-champagne-gold)/70
                        bg-[rgba(214,185,132,0.12)]
                        text-champagne-soft
                      `
                      : `
                        border-(--color-gold-hairline)
                        text-(--color-muted-ivory)
                      `
                  )}
                >
                  <span>Auto</span>

                  <span className="text-[9px]">
                    {automaticProgression ? 'On' : 'Off'}
                  </span>
                </button>

                {/* MUSIC */}

                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-pressed={musicEnabled}
                  className={cn(
                    `
                      flex min-h-11
                      touch-manipulation
                      items-center justify-between
                      gap-2
                      rounded-(--radius-panel)
                      border px-3
                      text-[10px]
                      uppercase tracking-[0.12em]
                      transition-colors
                    `,
                    musicEnabled
                      ? `
                        border-(--color-champagne-gold)/70
                        bg-[rgba(214,185,132,0.12)]
                        text-champagne-soft
                      `
                      : `
                        border-(--color-gold-hairline)
                        text-(--color-muted-ivory)
                      `
                  )}
                >
                  <span>Music</span>

                  <span className="text-[9px]">
                    {musicEnabled ? 'On' : 'Off'}
                  </span>
                </button>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTROL DOCK */}

      <div
        className="
          luxury-panel
          pointer-events-auto
          flex
          w-full sm:w-fit
          max-w-full
          flex-nowrap
          items-center
          justify-between sm:justify-center
          gap-1 sm:gap-3
          overflow-x-auto
          rounded-full
          px-1.5 py-2
          sm:px-4
        "
        role="toolbar"
        aria-label="Story controls"
      >

        {/* PREVIOUS */}

        <button
          type="button"
          onClick={previousChapter}
          disabled={isFirst}
          aria-label="Previous chapter"
          className={buttonClass}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path
              d="M15 18l-6-6 6-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* PLAY / PAUSE */}

        <button
          type="button"
          onClick={togglePlayPause}
          aria-label={isPlaying ? 'Pause story' : 'Play story'}
          className="
            flex h-11 w-11 shrink-0
            touch-manipulation
            items-center justify-center
            rounded-full
            border
            border-(--color-champagne-gold)/60
            text-champagne-soft
            transition-colors
            hover:bg-[rgba(214,185,132,0.14)]
            active:scale-95
          "
        >
          {isPlaying ? (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="6" y="5" width="4" height="14" rx="0.5" />
              <rect x="14" y="5" width="4" height="14" rx="0.5" />
            </svg>
          ) : (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M7 5.5v13l11-6.5L7 5.5z" />
            </svg>
          )}
        </button>

        {/* NEXT */}

        <button
          type="button"
          onClick={nextChapter}
          disabled={isLast}
          aria-label="Next chapter"
          className={buttonClass}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path
              d="M9 18l6-6-6-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* DESKTOP CHAPTER PROGRESS */}

        <div
          className="
            hidden sm:flex
            items-center
            gap-1.5
            border-x
            border-(--color-gold-hairline)
            px-3
          "
          role="group"
          aria-label="Chapter progress"
        >
          {CHAPTERS.map((chapter, idx) => {
            const active = idx === currentChapter;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => setCurrentChapter(idx)}
                aria-label={`Go to Chapter ${chapter.number}: ${chapter.title}`}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  `
                    flex h-9
                    items-center
                    justify-center
                    touch-manipulation
                  `,
                  'group'
                )}
              >
                <span
                  className={cn(
                    'h-0.75 rounded-full transition-all duration-300',
                    active
                      ? 'w-6 bg-(--color-champagne-gold)'
                      : idx < currentChapter
                        ? 'w-3 bg-warm-gold/70'
                        : 'w-2 bg-ivory/20 group-hover:bg-ivory/45'
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* MOBILE CHAPTER INDICATOR */}

        <span
          className="
            sm:hidden
            flex shrink-0
            items-center justify-center
            px-1
            text-[10px]
            font-display
            tabular-nums
            tracking-[0.15em]
            text-(--color-champagne-gold)
          "
          aria-label={`Chapter ${currentChapter + 1} of ${CHAPTERS.length}`}
        >
          {currentChapter + 1}/{CHAPTERS.length}
        </span>

        {/* MUSIC */}

        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicEnabled ? 'Mute music' : 'Unmute music'}
          aria-pressed={musicEnabled}
          className={cn(
            buttonClass,
            musicEnabled
              ? 'text-champagne-soft'
              : 'text-(--color-subtle-ivory)'
          )}
        >
          {musicEnabled ? (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                d="M11 5L6 9H2v6h4l5 4V5z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.54 8.46a5 5 0 010 7.07"
                strokeLinecap="round"
              />
              <path
                d="M19.07 4.93a10 10 0 010 14.14"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                d="M11 5L6 9H2v6h4l5 4V5z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M23 9l-6 6M17 9l6 6" />
            </svg>
          )}
        </button>

        {/* SETTINGS BUTTON */}

        <button
          type="button"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-expanded={settingsOpen}
          aria-controls="experience-settings-panel"
          aria-label="Toggle experience settings"
          className={cn(
            `
              flex min-h-11
              shrink-0
              touch-manipulation
              items-center justify-center
              rounded-full
              border
              px-2 sm:px-3
              text-[9px] sm:text-[10px]
              uppercase
              tracking-widest sm:tracking-[0.14em]
              transition-colors
              active:scale-95
            `,
            settingsOpen
              ? `
                border-(--color-champagne-gold)/70
                bg-[rgba(214,185,132,0.12)]
                text-champagne-soft
              `
              : `
                border-(--color-gold-hairline)
                text-(--color-muted-ivory)
              `
          )}
        >
          Controls
        </button>

      </div>
    </motion.div>
  );
}
