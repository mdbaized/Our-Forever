import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { hiddenSurpriseData } from '../../../data/hiddenSurpriseData';
import { useHiddenSurpriseStore } from '../hiddenSurpriseStore';

function GoldCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={`w-6 h-6 sm:w-7 sm:h-7 pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 32 V8 C2 4.7 4.7 2 8 2 H32" stroke="#C6A15B" strokeWidth="1.2" strokeOpacity="0.85" />
      <circle cx="9" cy="9" r="1.4" fill="#E7D3A1" fillOpacity="0.8" />
    </svg>
  );
}

function renderFormattedText(text) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#E7D3A1]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

/**
 * Clean 4-stage mobile-first HTML overlay for Chapter VII — HIDDEN SURPRISE.
 * Stages: 'intro' -> 'find-key' -> 'unlocking' -> 'surprise'
 */
export function SurpriseOverlay({ isLoading = false }) {
  const stage = useHiddenSurpriseStore((s) => s.stage);
  const isKeyFlying = useHiddenSurpriseStore((s) => s.isKeyFlying);
  const isUnlockingSequence = useHiddenSurpriseStore((s) => s.isUnlockingSequence);

  const setStage = useHiddenSurpriseStore((s) => s.setStage);
  const setIsKeyFlying = useHiddenSurpriseStore((s) => s.setIsKeyFlying);
  const setIsUnlockingSequence = useHiddenSurpriseStore((s) => s.setIsUnlockingSequence);
  const setUnlockPhase = useHiddenSurpriseStore((s) => s.setUnlockPhase);
  const reset = useHiddenSurpriseStore((s) => s.reset);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  const handleDiscover = useCallback(() => {
    setStage('find-key');
  }, [setStage]);

  const handleTakeKey = useCallback(() => {
    if (stage !== 'find-key' || isKeyFlying) return;
    setIsKeyFlying(true);
  }, [isKeyFlying, setIsKeyFlying, stage]);

  const handleUnlockDoor = useCallback(() => {
    if (stage !== 'unlocking' || isUnlockingSequence) return;
    if (reducedMotion) {
      setStage('surprise');
      return;
    }
    setIsUnlockingSequence(true);
    setUnlockPhase('insert');
  }, [isUnlockingSequence, reducedMotion, setIsUnlockingSequence, setStage, setUnlockPhase, stage]);

  const handleReplay = useCallback(() => {
    reset();
  }, [reset]);

  const [photoError, setPhotoError] = useState(false);
  const { intro, keyStep, unlockStep, surprise } = hiddenSurpriseData;
  const showPhoto =
    surprise.optionalPhoto.enabled &&
    Boolean(surprise.optionalPhoto.src) &&
    !photoError;
  const showLetter = surprise.optionalLetter.enabled;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
      {/* STAGE 1 — INTRO */}
      <AnimatePresence>
        {stage === 'intro' && !isLoading && (
          <motion.section
            key="surprise-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-between h-full w-full px-5 sm:px-8"
            style={{
              paddingTop: 'calc(clamp(74px, 11vh, 104px) + var(--safe-top))',
              paddingBottom: 'calc(clamp(96px, 14vh, 120px) + var(--safe-bottom))',
            }}
          >
            <header className="text-center max-w-2xl mx-auto">
              <p className="font-display text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#E7D3A1]/90 mb-2.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                CHAPTER {hiddenSurpriseData.chapterNumber} · {hiddenSurpriseData.chapterTitle}
              </p>
              <h1
                className="font-display gold-text-gradient uppercase font-normal tracking-[0.12em] sm:tracking-[0.18em] leading-[1.2]"
                style={{
                  fontSize: 'clamp(1.22rem, 4.4vw, 2.5rem)',
                  filter: 'drop-shadow(0 3px 14px rgba(0,0,0,0.9))',
                }}
              >
                {intro.title}
              </h1>
              <div className="gold-divider w-28 sm:w-44 mx-auto my-3" aria-hidden="true" />
              <p
                className="font-serif-editorial italic text-[#F5EAD5]/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.92)]"
                style={{ fontSize: 'clamp(0.96rem, 2.2vw, 1.18rem)' }}
              >
                {intro.subtitle}
              </p>
            </header>

            <div className="flex justify-center pointer-events-auto">
              <button
                type="button"
                onClick={handleDiscover}
                className="min-h-12 px-7 sm:px-9 py-3 rounded-full border border-[#E7D3A1]/70 bg-[#0b0b0e]/82 backdrop-blur-md text-[11px] sm:text-xs font-display uppercase tracking-[0.26em] text-[#F5EAD5] shadow-[0_14px_40px_rgba(0,0,0,0.72)] transition-colors hover:border-[#E7D3A1] hover:text-[#E7D3A1] active:scale-[0.97]"
              >
                {intro.buttonLabel}
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* STAGE 2 — FIND KEY */}
      <AnimatePresence>
        {stage === 'find-key' && (
          <motion.section
            key="surprise-find-key"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-between h-full w-full px-5 sm:px-8"
            style={{
              paddingTop: 'calc(clamp(74px, 11vh, 104px) + var(--safe-top))',
              paddingBottom: 'calc(clamp(96px, 14vh, 120px) + var(--safe-bottom))',
            }}
          >
            <header className="text-center max-w-xl mx-auto">
              <h2
                className="font-serif-editorial italic text-[#F5EAD5] drop-shadow-[0_2px_12px_rgba(0,0,0,0.92)]"
                style={{ fontSize: 'clamp(1.35rem, 4vw, 2.1rem)' }}
              >
                {keyStep.prompt}
              </h2>
            </header>

            <div className="flex justify-center pointer-events-auto">
              <button
                type="button"
                onClick={handleTakeKey}
                disabled={isKeyFlying}
                className="inline-flex items-center gap-2.5 min-h-12 px-7 sm:px-9 py-3 rounded-full border border-[#E7D3A1]/70 bg-[#0b0b0e]/82 backdrop-blur-md text-[11px] sm:text-xs font-display uppercase tracking-[0.26em] text-[#F5EAD5] shadow-[0_14px_40px_rgba(0,0,0,0.72)] transition-colors hover:border-[#E7D3A1] hover:text-[#E7D3A1] disabled:opacity-60 active:scale-[0.97]"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#E7D3A1"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="12" r="4" />
                  <path d="M12 12h9M18 12v3M21 12v2" />
                </svg>
                <span>{keyStep.buttonLabel}</span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* STAGE 3 — UNLOCKING */}
      <AnimatePresence>
        {stage === 'unlocking' && (
          <motion.section
            key="surprise-unlock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-between h-full w-full px-5 sm:px-8"
            style={{
              paddingTop: 'calc(clamp(74px, 11vh, 104px) + var(--safe-top))',
              paddingBottom: 'calc(clamp(96px, 14vh, 120px) + var(--safe-bottom))',
            }}
          >
            <header className="text-center max-w-xl mx-auto">
              <h2
                className="font-display gold-text-gradient uppercase tracking-[0.18em]"
                style={{ fontSize: 'clamp(1.2rem, 3.8vw, 2rem)' }}
              >
                {unlockStep.prompt}
              </h2>
            </header>

            <div className="flex justify-center pointer-events-auto">
              {!isUnlockingSequence ? (
                <button
                  type="button"
                  onClick={handleUnlockDoor}
                  className="min-h-12 px-7 sm:px-9 py-3 rounded-full border border-[#E7D3A1]/75 bg-[#1a130b]/85 backdrop-blur-md text-[11px] sm:text-xs font-display uppercase tracking-[0.26em] text-[#E7D3A1] shadow-[0_14px_40px_rgba(0,0,0,0.72)] transition-colors hover:border-[#E7D3A1] hover:bg-[#2a1d10]/92 active:scale-[0.97]"
                >
                  {unlockStep.buttonLabel}
                </button>
              ) : (
                <p
                  className="font-serif-editorial italic text-sm sm:text-base tracking-[0.08em] text-[#E7D3A1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
                  aria-live="polite"
                >
                  {unlockStep.openingStatus}
                </p>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* STAGE 4 — STARLIT SECRET GARDEN & SURPRISE CARD */}
      <AnimatePresence>
        {stage === 'surprise' && (
          <motion.div
            key="surprise-card-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-20 flex items-center justify-center px-3 pointer-events-auto"
            style={{
              paddingTop: 'calc(72px + var(--safe-top))',
              paddingBottom: 'calc(84px + var(--safe-bottom))',
            }}
          >
            <motion.article
              initial={{ opacity: 0, y: 22, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[92vw] max-w-160 max-h-[calc(100dvh-165px)] overflow-y-auto overscroll-contain rounded-md border border-[#C6A15B]/60 bg-[#0B0B0E]/85 backdrop-blur-md px-6 py-7 sm:px-10 sm:py-9 text-center shadow-[0_28px_80px_rgba(0,0,0,0.82)]"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              <GoldCorner className="absolute top-2.5 left-2.5" />
              <GoldCorner className="absolute top-2.5 right-2.5 rotate-90" />
              <GoldCorner className="absolute bottom-2.5 left-2.5 -rotate-90" />
              <GoldCorner className="absolute bottom-2.5 right-2.5 rotate-180" />

              <p className="font-display text-[10px] uppercase tracking-[0.34em] text-[#E7D3A1]/85">
                {surprise.eyebrow}
              </p>

              <h2
                className="font-display gold-text-gradient uppercase font-normal tracking-[0.16em] mt-2.5"
                style={{ fontSize: 'clamp(1.35rem, 4.5vw, 2.3rem)' }}
              >
                {surprise.heading}
              </h2>

              <div className="gold-divider w-32 sm:w-44 mx-auto my-4" aria-hidden="true" />

              <p
                className="font-serif-editorial italic text-[#F5EAD5]/92 leading-relaxed"
                style={{ fontSize: 'clamp(1rem, 2.35vw, 1.2rem)' }}
              >
                {surprise.leadQuote}
              </p>

              <p
                className="font-serif-editorial text-[#E7D3A1] leading-relaxed mt-4"
                style={{ fontSize: 'clamp(1.04rem, 2.5vw, 1.24rem)' }}
              >
                {surprise.mainMessage}
              </p>

              {showPhoto && (
                <figure className="mt-6 rounded-sm border border-[#C6A15B]/55 bg-[#121012] p-2">
                  <img
                    src={surprise.optionalPhoto.src}
                    alt={surprise.optionalPhoto.alt}
                    onError={() => setPhotoError(true)}
                    className="w-full max-h-72 object-cover rounded-xs"
                  />
                  {surprise.optionalPhoto.caption && (
                    <figcaption className="mt-2 font-serif-editorial italic text-sm text-[#E7D3A1]/85">
                      {surprise.optionalPhoto.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {showLetter && (
                <div className="border-y border-[#C6A15B]/30 py-6 my-6 text-left">
                  <p className="font-serif-editorial font-semibold text-lg sm:text-xl text-[#E7D3A1] mb-4">
                    {surprise.optionalLetter.salutation}
                  </p>
                  <div className="space-y-4 font-serif-editorial text-[15px] sm:text-base leading-[1.8] text-[#F5EAD5]/95">
                    {surprise.optionalLetter.paragraphs.map((p, idx) => (
                      <p key={`opt-p-${idx}`}>{renderFormattedText(p)}</p>
                    ))}
                  </div>
                  <div className="mt-6">
                    <p className="font-serif-editorial text-[15px] sm:text-base text-[#F5EAD5]/85">
                      {surprise.optionalLetter.signOff}
                    </p>
                    <p className="font-serif-editorial italic font-semibold text-lg sm:text-xl text-[#E7D3A1] mt-1">
                      {surprise.optionalLetter.signature}
                    </p>
                  </div>
                </div>
              )}

              <div className="gold-divider w-28 sm:w-40 mx-auto my-6 opacity-80" aria-hidden="true" />

              <p
                className="font-serif-editorial italic text-[#F5EAD5]/90 leading-relaxed max-w-md mx-auto"
                style={{ fontSize: 'clamp(0.98rem, 2.25vw, 1.14rem)' }}
              >
                &ldquo;{surprise.closingQuote}&rdquo;
              </p>

              <p className="font-display gold-text-gradient uppercase tracking-[0.26em] text-xl sm:text-2xl mt-5">
                {surprise.finalBrand}
              </p>
              <p className="font-serif-editorial italic text-sm text-[#E7D3A1]/80 mt-1">
                {surprise.finalSubtext}
              </p>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="min-h-12 px-7 py-2.5 rounded-full border border-[#C6A15B]/60 bg-[#14110c]/80 text-[10px] sm:text-[11px] font-display uppercase tracking-[0.24em] text-[#E7D3A1] transition-colors hover:border-[#E7D3A1] hover:text-[#F5EAD5] active:scale-[0.97]"
                >
                  {surprise.replayLabel}
                </button>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
