import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { hiddenSurpriseData } from '../../../data/hiddenSurpriseData';

function GoldCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 42 42"
      className={`w-6 h-6 sm:w-8 sm:h-8 pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 38 V10 C2 5.5 5.5 2 10 2 H38"
        stroke="#A9854F"
        strokeWidth="1.2"
        strokeOpacity="0.82"
      />
      <path
        d="M7 28 V12 C7 9.2 9.2 7 12 7 H28"
        stroke="#C6A15B"
        strokeWidth="0.75"
        strokeOpacity="0.52"
      />
      <circle cx="11" cy="11" r="1.5" fill="#C6A15B" fillOpacity="0.78" />
    </svg>
  );
}

function GoldDivider({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 18"
      className={`w-36 sm:w-48 h-4 mx-auto ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 9 H74 C84 9 88 3.5 100 3.5 C112 3.5 116 9 126 9 H196"
        stroke="#B58A49"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M100 3 L106 9 L100 15 L94 9 Z"
        stroke="#C6A15B"
        strokeWidth="0.9"
        fill="#E7D3A1"
        fillOpacity="0.4"
      />
    </svg>
  );
}

function renderFormattedText(text) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#5A1826]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

/**
 * Intimate mobile-first parchment letter reader for Ruhi.
 * Begins with "Do you remember the day we first met?" then gently reveals
 * the fuchka & hand-holding memories and the remaining letter paragraphs,
 * with a "READ FULL LETTER" button to skip directly to the complete letter.
 */
export function RuhiLetterReader({
  reducedMotion = false,
  onContinue,
  onClose,
}) {
  const { ruhiLetter } = hiddenSurpriseData;
  const totalParagraphs = ruhiLetter.paragraphs.length;

  // Starts at 0 (teaser visible), then reveals 1..totalParagraphs sequentially
  const [visibleCount, setVisibleCount] = useState(
    reducedMotion ? totalParagraphs : 0
  );
  const [showSignature, setShowSignature] = useState(reducedMotion);

  const isFullyRevealed = visibleCount >= totalParagraphs && showSignature;

  useEffect(() => {
    if (reducedMotion || isFullyRevealed) return;

    // Emotional slightly longer pause on the teaser & first two special memories
    const delay =
      visibleCount === 0
        ? 1100
        : visibleCount === 1
          ? 1250
          : visibleCount === 2
            ? 1450
            : visibleCount === 3
              ? 1350
              : 620;

    const timer = window.setTimeout(() => {
      if (visibleCount < totalParagraphs) {
        setVisibleCount((c) => c + 1);
      } else {
        setShowSignature(true);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isFullyRevealed, reducedMotion, totalParagraphs, visibleCount]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSkipAnimation = () => {
    setVisibleCount(totalParagraphs);
    setShowSignature(true);
  };

  return (
    <motion.div
      key="ruhi-letter-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ruhi-letter-salutation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#060606]/72 backdrop-blur-[5px] pointer-events-auto"
      style={{
        paddingTop: 'calc(clamp(68px, 10vh, 92px) + var(--safe-top))',
        paddingBottom: 'calc(clamp(82px, 12vh, 104px) + var(--safe-bottom))',
        paddingLeft: 'calc(12px + var(--safe-left))',
        paddingRight: 'calc(12px + var(--safe-right))',
      }}
    >
      <motion.article
        initial={{ opacity: 0, y: 24, scale: 0.975 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-[92vw] max-w-[680px] max-h-full overflow-y-auto overscroll-contain rounded-[6px] border border-[#C6A15B]/75 px-5 py-7 sm:px-10 sm:py-10 md:px-13 md:py-12 shadow-[0_28px_80px_rgba(0,0,0,0.82)]"
        style={{
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'thin',
          scrollbarColor: '#A9854F transparent',
          backgroundImage:
            'radial-gradient(ellipse at 50% 0%, rgba(255,250,238,0.68) 0%, transparent 62%), linear-gradient(155deg, #F8EFE0 0%, #EFE2CA 54%, #E4D2B3 100%)',
        }}
      >
        {/* Subtle horizontal paper fiber texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(142,109,53,0.22) 28px)',
          }}
        />

        {/* Delicate inner frame */}
        <div
          className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-[3px] border border-[#C6A15B]/32"
          aria-hidden="true"
        />

        {/* Antique gold ornamental corners */}
        <GoldCorner className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5" />
        <GoldCorner className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 rotate-90" />
        <GoldCorner className="absolute bottom-2.5 left-2.5 sm:bottom-3.5 sm:left-3.5 -rotate-90" />
        <GoldCorner className="absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 rotate-180" />

        {/* Close / back to garden button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={ruhiLetter.closeAriaLabel}
          className="sticky top-0 float-right z-20 -mr-1 -mt-1 sm:-mr-3 sm:-mt-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C6A15B]/55 bg-[#F6EDE0]/92 text-[#5C4120] shadow-xs transition-colors hover:border-[#641D2C]/65 hover:bg-[#641D2C] hover:text-[#F5EAD5] active:scale-95"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {/* Letter Content */}
        <div className="relative z-10 text-[#2C1F14] clear-both">
          <p className="text-center font-display text-[9px] sm:text-[10px] uppercase tracking-[0.34em] text-[#8E6D35]">
            {hiddenSurpriseData.chapterLabel}
          </p>

          <GoldDivider className="my-3 sm:my-3.5" />

          {/* Salutation */}
          <h2
            id="ruhi-letter-salutation"
            className="font-serif-editorial italic font-semibold text-[#5A1826] tracking-[0.015em] mt-3 mb-4"
            style={{ fontSize: 'clamp(1.4rem, 4vw, 1.95rem)' }}
          >
            {ruhiLetter.salutation}
          </h2>

          {/* Opening memory teaser before paragraph reveal completes */}
          {visibleCount === 0 && !reducedMotion && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif-editorial italic text-[#641D2C]/90 my-8 text-center"
              style={{ fontSize: 'clamp(1.18rem, 3vw, 1.42rem)' }}
            >
              {ruhiLetter.memoryTeaser}
            </motion.p>
          )}

          {/* Skip animation control while letter is still revealing */}
          {!isFullyRevealed && (
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={handleSkipAnimation}
                className="text-[10px] font-display uppercase tracking-[0.22em] text-[#7B5B2C] underline underline-offset-4 decoration-[#C6A15B]/70 transition-colors hover:text-[#5A1826]"
              >
                {ruhiLetter.skipLabel}
              </button>
            </div>
          )}

          {/* Exact personal letter paragraphs */}
          <div
            className="space-y-4 sm:space-y-5 font-serif-editorial text-[#342519]"
            style={{
              fontSize: 'clamp(1.03rem, 2.35vw, 1.16rem)',
              lineHeight: 1.78,
            }}
          >
            {ruhiLetter.paragraphs.slice(0, visibleCount).map((text, idx) => {
              const isSpecialMemory = idx === 1 || idx === 2;
              return (
                <motion.p
                  key={`ruhi-para-${idx}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: isSpecialMemory ? 0.9 : 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={
                    isSpecialMemory
                      ? 'pl-3 border-l border-[#C6A15B]/55'
                      : undefined
                  }
                >
                  {renderFormattedText(text)}
                </motion.p>
              );
            })}
          </div>

          {/* Handwritten-style signature reveal */}
          {showSignature && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 sm:mt-10"
            >
              <p className="font-serif-editorial text-[#4A3521] text-base sm:text-lg">
                {ruhiLetter.closing}
              </p>

              <motion.p
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
                }
                animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                transition={{
                  duration: reducedMotion ? 0 : 1.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="font-serif-editorial italic font-semibold text-[#641D2C] mt-1 tracking-[0.02em]"
                style={{ fontSize: 'clamp(1.5rem, 4.4vw, 2.05rem)' }}
              >
                {ruhiLetter.signature}
              </motion.p>

              <GoldDivider className="my-6 opacity-80" />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onContinue}
                  className="min-h-[44px] px-7 py-2.5 rounded-full border border-[#641D2C]/55 bg-[#641D2C]/12 text-[10px] sm:text-[11px] font-display uppercase tracking-[0.24em] text-[#641D2C] transition-colors hover:bg-[#641D2C] hover:text-[#F5EAD5] active:scale-[0.97]"
                >
                  {ruhiLetter.continueLabel}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.article>
    </motion.div>
  );
}
