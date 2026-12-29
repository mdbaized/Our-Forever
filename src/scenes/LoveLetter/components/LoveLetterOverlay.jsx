import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { loveLetterData } from '../../../data/loveLetterData';
import { useLoveLetterStore } from '../loveLetterStore';
import { LetterControls } from './LetterControls';

function GoldCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 42 42"
      className={`w-7 h-7 sm:w-9 sm:h-9 pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 38 V10 C2 5.5 5.5 2 10 2 H38"
        stroke="#A9854F"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <path
        d="M7 28 V12 C7 9.2 9.2 7 12 7 H28"
        stroke="#C6A15B"
        strokeWidth="0.75"
        strokeOpacity="0.55"
      />
      <circle cx="11" cy="11" r="1.6" fill="#C6A15B" fillOpacity="0.8" />
    </svg>
  );
}

/**
 * Renders **bold** inline segments cleanly without external markdown libraries.
 */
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

function GoldFlourish({ className = '' }) {
  return (
    <svg
      viewBox="0 0 220 20"
      className={`w-44 sm:w-56 h-5 mx-auto ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 10 H78 C90 10 95 4 110 4 C125 4 130 10 142 10 H214"
        stroke="#B58A49"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M110 3 L117 10 L110 17 L103 10 Z"
        stroke="#C6A15B"
        strokeWidth="1"
        fill="#E7D3A1"
        fillOpacity="0.4"
      />
      <circle cx="78" cy="10" r="1.8" fill="#B58A49" />
      <circle cx="142" cy="10" r="1.8" fill="#B58A49" />
    </svg>
  );
}

/**
 * Mobile-first luxury HTML overlay for Chapter VI — LOVE LETTER.
 * Coordinates seamlessly with the 3D envelope opening sequence.
 */
export function LoveLetterOverlay({ isLoading = false }) {
  const stage = useLoveLetterStore((s) => s.stage);
  const setStage = useLoveLetterStore((s) => s.setStage);
  const reset = useLoveLetterStore((s) => s.reset);

  const timersRef = useRef([]);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Escape key returns from letter reader to the 3D writing room view
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && stage === 'revealed') {
        event.stopPropagation();
        setStage('viewing');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setStage, stage]);

  const handleOpenLetter = useCallback(() => {
    clearTimers();
    if (reducedMotion) {
      setStage('revealed');
      return;
    }

    setStage('opening');
    const t1 = window.setTimeout(() => {
      setStage('unfolding');
    }, 1150);
    const t2 = window.setTimeout(() => {
      setStage('revealed');
    }, 2550);
    timersRef.current.push(t1, t2);
  }, [clearTimers, reducedMotion, setStage]);

  const handleReplay = useCallback(() => {
    clearTimers();
    reset();
  }, [clearTimers, reset]);

  const handleViewRoom = useCallback(() => {
    setStage('viewing');
  }, [setStage]);

  const handleReopenReader = useCallback(() => {
    setStage('revealed');
  }, [setStage]);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
      {/* =================================================
          STAGE 1 — DISCOVER THE LETTER
          Positioned cleanly so the 3D envelope remains visible
      ================================================= */}
      <AnimatePresence>
        {stage === 'discover' && !isLoading && (
          <motion.section
            key="love-letter-discover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between h-full w-full px-5 sm:px-8"
            style={{
              paddingTop: 'calc(clamp(74px, 11vh, 108px) + var(--safe-top))',
              paddingBottom: 'calc(clamp(96px, 14vh, 128px) + var(--safe-bottom))',
            }}
          >
            {/* Top title */}
            <motion.header
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="text-center max-w-2xl mx-auto"
            >
              <p className="font-display text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#E7D3A1]/90 mb-2.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                {loveLetterData.chapterLabel}
              </p>
              <h1
                className="font-display gold-text-gradient uppercase font-normal tracking-[0.14em] sm:tracking-[0.2em] leading-[1.18]"
                style={{
                  fontSize: 'clamp(1.35rem, 4.6vw, 2.75rem)',
                  filter: 'drop-shadow(0 3px 14px rgba(0,0,0,0.85))',
                }}
              >
                {loveLetterData.title}
              </h1>
              <div className="gold-divider w-28 sm:w-44 mx-auto my-3" aria-hidden="true" />
              <p
                className="font-serif-editorial italic text-[#F5EAD5]/90 leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                style={{ fontSize: 'clamp(0.95rem, 2.2vw, 1.18rem)' }}
              >
                {loveLetterData.discoveryPrompt}
              </p>
            </motion.header>

            {/* Bottom touch-friendly primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-2.5 pointer-events-auto"
            >
              <button
                type="button"
                onClick={handleOpenLetter}
                className="group relative inline-flex items-center gap-2.5 min-h-[48px] px-7 sm:px-9 py-3 rounded-full border border-[#E7D3A1]/65 bg-[#0c0a0a]/78 backdrop-blur-md text-[11px] sm:text-xs font-display uppercase tracking-[0.28em] text-[#F5EAD5] shadow-[0_14px_40px_rgba(0,0,0,0.65)] transition-all duration-300 hover:border-[#E7D3A1] hover:bg-[#1a1410]/88 hover:text-[#E7D3A1] active:scale-[0.97]"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#E7D3A1"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
                  <path d="M3 7l9 6.2L21 7" />
                </svg>
                <span>{loveLetterData.openButtonLabel}</span>
              </button>
              <span className="text-[10px] uppercase tracking-[0.26em] text-[#E7D3A1]/55">
                {loveLetterData.subtitle}
              </span>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* =================================================
          STAGE 2–3 — SUBTLE TRANSITION STATUS
      ================================================= */}
      <AnimatePresence>
        {(stage === 'opening' || stage === 'unfolding') && (
          <motion.div
            key="love-letter-transition-cue"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-x-0 flex justify-center px-6"
            style={{
              bottom: 'calc(clamp(96px, 14vh, 130px) + var(--safe-bottom))',
            }}
            aria-live="polite"
          >
            <p className="font-serif-editorial italic text-sm sm:text-base tracking-[0.08em] text-[#E7D3A1] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              {stage === 'opening'
                ? loveLetterData.openingStatus
                : loveLetterData.unfoldingStatus}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================
          STAGE 5 — VIEWING ROOM MINI ACTION
      ================================================= */}
      <AnimatePresence>
        {stage === 'viewing' && (
          <motion.div
            key="love-letter-reopen"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-x-0 flex justify-center gap-3 px-4 pointer-events-auto"
            style={{
              bottom: 'calc(clamp(94px, 14vh, 126px) + var(--safe-bottom))',
            }}
          >
            <button
              type="button"
              onClick={handleReopenReader}
              className="min-h-[44px] px-6 py-2.5 rounded-full border border-[#E7D3A1]/70 bg-[#0c0a0a]/80 backdrop-blur-md text-[11px] font-display uppercase tracking-[0.24em] text-[#F5EAD5] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-colors hover:border-[#E7D3A1] hover:text-[#E7D3A1] active:scale-[0.97]"
            >
              {loveLetterData.actions.readLetter}
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#C6A15B]/45 bg-[#0c0a0a]/68 backdrop-blur-md text-[10px] sm:text-[11px] font-display uppercase tracking-[0.22em] text-[#E7D3A1]/85 transition-colors hover:border-[#E7D3A1] active:scale-[0.97]"
            >
              {loveLetterData.actions.replay}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================
          STAGE 4 — REVEALED HANDWRITTEN LOVE LETTER
          Mobile-first parchment reading experience
      ================================================= */}
      <AnimatePresence>
        {stage === 'revealed' && (
          <motion.div
            key="love-letter-reader"
            role="dialog"
            aria-modal="true"
            aria-labelledby="love-letter-salutation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-[#070606]/62 backdrop-blur-[4px] pointer-events-auto"
            style={{
              paddingTop: 'calc(clamp(68px, 10vh, 96px) + var(--safe-top))',
              paddingBottom: 'calc(clamp(82px, 12vh, 108px) + var(--safe-bottom))',
              paddingLeft: 'calc(12px + var(--safe-left))',
              paddingRight: 'calc(12px + var(--safe-right))',
            }}
          >
            <motion.article
              initial={{ opacity: 0, y: 26, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[92vw] max-w-[700px] max-h-full overflow-y-auto overscroll-contain rounded-[6px] border border-[#C6A15B]/75 px-6 py-8 sm:px-11 sm:py-11 md:px-14 md:py-12 shadow-[0_28px_80px_rgba(0,0,0,0.78)]"
              style={{
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'thin',
                scrollbarColor: '#A9854F transparent',
                backgroundImage:
                  'radial-gradient(ellipse at 50% 0%, rgba(255,250,238,0.65) 0%, transparent 60%), linear-gradient(155deg, #F8EFE0 0%, #EFE2CA 54%, #E4D2B3 100%)',
              }}
            >
              {/* Subtle cotton paper horizontal fiber texture */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.1]"
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent, transparent 26px, rgba(142,109,53,0.22) 27px)',
                }}
              />

              {/* Inner double hairline frame */}
              <div
                className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-[3px] border border-[#C6A15B]/35"
                aria-hidden="true"
              />

              {/* Ornamental antique gold corners */}
              <GoldCorner className="absolute top-3 left-3 sm:top-4 sm:left-4" />
              <GoldCorner className="absolute top-3 right-3 sm:top-4 sm:right-4 rotate-90" />
              <GoldCorner className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 -rotate-90" />
              <GoldCorner className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 rotate-180" />

              {/* Close / Back to Desk button */}
              <button
                type="button"
                onClick={handleViewRoom}
                aria-label={loveLetterData.actions.closeAriaLabel}
                className="sticky top-0 float-right z-20 -mr-2 -mt-2 sm:-mr-4 sm:-mt-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C6A15B]/55 bg-[#F6EDE0]/92 text-[#5C4120] shadow-sm backdrop-blur-xs transition-colors hover:border-[#641D2C]/65 hover:bg-[#641D2C] hover:text-[#F5EAD5] active:scale-95"
              >
                <svg
                  width="15"
                  height="15"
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

              {/* Letter content */}
              <div className="relative z-10 text-[#2C1F14] clear-both">
                <p className="text-center font-display text-[9px] sm:text-[10px] uppercase tracking-[0.34em] text-[#8E6D35]">
                  {loveLetterData.chapterLabel}
                </p>

                <GoldFlourish className="my-3.5 sm:my-4" />

                <h2
                  id="love-letter-salutation"
                  className="font-serif-editorial italic font-semibold text-[#2A1B11] tracking-[0.02em] mt-4 mb-5"
                  style={{ fontSize: 'clamp(1.35rem, 3.8vw, 1.85rem)' }}
                >
                  {loveLetterData.salutation}
                </h2>

                <div
                  className="space-y-4 sm:space-y-5 font-serif-editorial text-[#342519]"
                  style={{
                    fontSize: 'clamp(1.04rem, 2.3vw, 1.18rem)',
                    lineHeight: 1.75,
                  }}
                >
                  {loveLetterData.paragraphs.map((text, idx) => (
                    <motion.p
                      key={`para-${idx}`}
                      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: reducedMotion ? 0 : Math.min(0.65, 0.08 + idx * 0.04),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {renderFormattedText(text)}
                    </motion.p>
                  ))}
                </div>

                {/* Signature reveal */}
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.75,
                    delay: reducedMotion ? 0 : 0.78,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-8 sm:mt-9"
                >
                  <p className="font-serif-editorial text-[#4A3521] text-base sm:text-lg">
                    {loveLetterData.closing}
                  </p>
                  <p
                    className="font-serif-editorial italic font-semibold text-[#641D2C] mt-1 tracking-[0.03em]"
                    style={{ fontSize: 'clamp(1.45rem, 4.2vw, 2rem)' }}
                  >
                    {loveLetterData.signature}
                  </p>

                  <GoldFlourish className="my-5 sm:my-6 opacity-80" />

                  <p
                    className="text-center font-serif-editorial italic text-[#4E3721] tracking-[0.02em] max-w-md mx-auto"
                    style={{ fontSize: 'clamp(0.98rem, 2.2vw, 1.12rem)' }}
                  >
                    &ldquo;{loveLetterData.closingQuote}&rdquo;
                  </p>
                </motion.div>

                <LetterControls
                  onReplay={handleReplay}
                  onViewRoom={handleViewRoom}
                />
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
