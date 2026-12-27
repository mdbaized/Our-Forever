
import { AnimatePresence, motion } from 'framer-motion';

import { anniversaryData } from '../../data/anniversaryData';
import { CHAPTERS } from '../../data/sceneConfig';

import { useExperienceStore } from '../../store/experienceStore';
import { cn } from '../../utils/cn';

export function ChapterMenu() {
  const isMenuOpen = useExperienceStore(
    (s) => s.isMenuOpen
  );

  const currentChapter = useExperienceStore(
    (s) => s.currentChapter
  );

  const setCurrentChapter = useExperienceStore(
    (s) => s.setCurrentChapter
  );

  const setIsMenuOpen = useExperienceStore(
    (s) => s.setIsMenuOpen
  );

  const handleSelect = (index) => {
    setCurrentChapter(index);
    setIsMenuOpen(false);
  };

  return (
    <AnimatePresence>
      {isMenuOpen && (
        <motion.aside
          id="chapter-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Chapter Navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="
            fixed inset-0 z-40
            marble-backdrop
            flex flex-col
            min-h-dvh
            overflow-x-hidden
            overflow-y-auto
            overscroll-contain
            luxury-scroll
            px-4 sm:px-8 md:px-16
          "
          style={{
            paddingTop:
              'calc(76px + env(safe-area-inset-top, 0px))',
            paddingBottom:
              'calc(20px + env(safe-area-inset-bottom, 0px))',
          }}
        >
          {/* HEADER */}
          <div
            className="
              flex w-full max-w-5xl
              mx-auto shrink-0
              items-center justify-between
              gap-3
              border-b
              border-(--color-gold-hairline)
              pb-5
            "
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <span
                className="
                  text-[9px] sm:text-[10px]
                  uppercase
                  tracking-[0.28em] sm:tracking-[0.34em]
                  text-(--color-champagne-gold)
                "
              >
                Story Chapters
              </span>

              <span
                className="
                  truncate
                  font-serif-editorial
                  italic
                  text-sm sm:text-base
                  text-(--color-muted-ivory)
                "
              >
                {anniversaryData.recipientName}
                {' · '}
                {anniversaryData.anniversaryDate}
              </span>
            </div>

            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              aria-label="Close chapter menu"
              className="
                flex min-h-11 min-w-11
                shrink-0
                touch-manipulation
                items-center justify-center
                rounded-full
                border
                border-(--color-gold-hairline)
                px-3 sm:px-4
                text-[9px] sm:text-[10px]
                uppercase
                tracking-[0.18em]
                text-ivory/85
                transition-colors
                hover:border-(--color-champagne-gold)
                hover:text-champagne-soft
              "
            >
              Close
            </button>
          </div>

          {/* CHAPTER NAVIGATION */}
          <nav
            className="
              w-full max-w-5xl
              mx-auto
              flex-1
              py-6 sm:py-8
            "
            aria-label="Chapters"
          >
            <ul
              className="
                grid
                grid-cols-1
                min-[380px]:grid-cols-2
                lg:grid-cols-4
                gap-2.5 sm:gap-4
              "
            >
              {CHAPTERS.map((chapter, idx) => {
                const isActive = idx === currentChapter;

                return (
                  <motion.li
                    key={chapter.id}
                    initial={{
                      opacity: 0,
                      y: 12,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: 0.35,
                      delay: 0.035 * idx,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="min-w-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(idx)}
                      aria-current={
                        isActive ? 'step' : undefined
                      }
                      className={cn(
                        `
                          group
                          flex w-full
                          min-h-28
                          sm:min-h-33
                          h-full
                          flex-col
                          items-start
                          justify-center
                          gap-2
                          rounded-(--radius-panel)
                          border
                          p-3.5 sm:p-5
                          text-left
                          transition-all
                          duration-300
                          touch-manipulation
                        `,
                        isActive
                          ? `
                            border-(--color-champagne-gold)/70
                            bg-[rgba(214,185,132,0.10)]
                            shadow-(--shadow-gold-soft)
                          `
                          : `
                            border-(--color-gold-hairline)
                            bg-[rgba(12,12,14,0.55)]
                            hover:border-(--color-champagne-gold)/45
                            hover:bg-[rgba(214,185,132,0.05)]
                          `
                      )}
                    >
                      {/* CHAPTER NUMBER */}
                      <span
                        className="
                          font-display
                          text-[10px] sm:text-xs
                          tracking-[0.26em]
                          text-(--color-champagne-gold)
                        "
                      >
                        {chapter.number}
                      </span>

                      {/* CHAPTER TITLE */}
                      <span
                        className="
                          wrap-break-word
                          font-display
                          text-xs sm:text-sm
                          leading-snug
                          tracking-[0.08em] sm:tracking-[0.12em]
                          text-ivory
                          transition-colors
                          group-hover:text-champagne-soft
                        "
                      >
                        {chapter.title}
                      </span>

                      {/* CHAPTER SUBTITLE */}
                      <span
                        className="
                          wrap-break-word
                          font-serif-editorial
                          italic
                          text-xs sm:text-sm
                          leading-snug
                          text-(--color-muted-ivory)
                        "
                      >
                        {chapter.subtitle}
                      </span>

                      {/* ACTIVE INDICATOR */}
                      {isActive && (
                        <span
                          className="
                            mt-1
                            h-0.5 w-7
                            rounded-full
                            bg-(--color-champagne-gold)
                          "
                        />
                      )}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          {/* FOOTER */}
          <footer
            className="
              flex w-full max-w-5xl
              mx-auto shrink-0
              flex-col gap-2
              border-t
              border-(--color-gold-hairline)
              pt-4
              text-[9px] sm:text-[10px]
              uppercase
              tracking-[0.16em] sm:tracking-[0.24em]
              text-(--color-subtle-ivory)
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <span className="truncate">
              {anniversaryData.projectName}
            </span>

            <span className="leading-relaxed sm:text-right">
              {anniversaryData.tagline}
            </span>
          </footer>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
