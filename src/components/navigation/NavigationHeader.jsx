
import { motion } from 'framer-motion';

import { anniversaryData } from '../../data/anniversaryData';
import { CHAPTERS } from '../../data/sceneConfig';
import { useExperienceStore } from '../../store/experienceStore';

export function NavigationHeader() {
  const currentChapter = useExperienceStore(
    (s) => s.currentChapter
  );

  const isMenuOpen = useExperienceStore(
    (s) => s.isMenuOpen
  );

  const toggleMenu = useExperienceStore(
    (s) => s.toggleMenu
  );

  const activeChapter =
    CHAPTERS[currentChapter] ?? CHAPTERS[0];

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: 0.2,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        fixed
        top-0 left-0 right-0
        z-20
        box-border
        flex w-full
        items-center justify-between
        gap-2 sm:gap-3
        pointer-events-none
      "
      style={{
        paddingTop: 'calc(12px + var(--safe-top))',
        paddingBottom: '12px',
        paddingLeft: 'calc(clamp(16px, 2.5vw, 40px) + var(--safe-left))',
        paddingRight: 'calc(clamp(16px, 2.5vw, 40px) + var(--safe-right))',
      }}
    >
      {/* BRAND */}

      <div
        className="
          flex min-w-0 flex-1
          items-center
          gap-2.5 sm:gap-3
        "
      >
        <span
          className="
            h-1.5 w-1.5
            shrink-0
            rotate-45
            border
            border-(--color-champagne-gold)/80
          "
          aria-hidden="true"
        />

        <span
          className="
            min-w-0
            truncate
            font-display
            text-[10px] sm:text-xs
            tracking-[0.18em] sm:tracking-[0.3em]
            text-champagne-soft/90
          "
          title={anniversaryData.projectName}
        >
          {anniversaryData.projectName}
        </span>
      </div>

      {/* CURRENT CHAPTER - TABLET / DESKTOP */}

      <div
        className="
          hidden md:flex
          min-w-0 max-w-[35vw]
          shrink
          items-center
          gap-3
          text-[11px]
          uppercase
          tracking-[0.2em]
          text-(--color-muted-ivory)
        "
      >
        <span
          className="
            shrink-0
            font-display
            text-(--color-champagne-gold)
          "
        >
          {activeChapter.number}
        </span>

        <span
          className="
            h-px w-6 shrink-0
            bg-(--color-gold-hairline-strong)
          "
          aria-hidden="true"
        />

        <span
          className="truncate"
          title={activeChapter.title}
        >
          {activeChapter.title}
        </span>
      </div>

      {/* CHAPTER MENU BUTTON */}

      <button
        type="button"
        onClick={toggleMenu}
        aria-expanded={isMenuOpen}
        aria-label={
          isMenuOpen
            ? 'Close chapters menu'
            : 'Open chapters menu'
        }
        className="
          group
          pointer-events-auto
          flex shrink-0
          min-h-11 min-w-11
          touch-manipulation
          items-center justify-center
          gap-2 sm:gap-3
          rounded-full
          border
          border-(--color-gold-hairline)
          bg-(--color-charcoal-glass)
          px-3 sm:px-3.5
          py-2
          text-[10px] sm:text-[11px]
          uppercase
          tracking-[0.16em] sm:tracking-[0.26em]
          text-ivory/90
          backdrop-blur-md
          transition-all duration-300
          hover:border-(--color-champagne-gold)/70
          hover:text-champagne-soft
          active:scale-[0.97]
        "
      >
        <span className="hidden sm:inline whitespace-nowrap">
          {isMenuOpen ? 'Close' : 'Chapters'}
        </span>

        {/* MENU ICON */}

        <span
          className="
            flex w-4 shrink-0
            flex-col gap-1
          "
          aria-hidden="true"
        >
          <span
            className={`
              h-px w-full
              bg-current
              transition-transform duration-300
              ${isMenuOpen
                ? 'translate-y-[2.5px] rotate-45'
                : ''
              }
            `}
          />

          <span
            className={`
              h-px w-full
              bg-current
              transition-transform duration-300
              ${isMenuOpen
                ? 'translate-y-[-2.5px] -rotate-45'
                : ''
              }
            `}
          />
        </span>
      </button>
    </motion.header>
  );
}
