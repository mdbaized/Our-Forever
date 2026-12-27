import { AnimatePresence, motion } from 'framer-motion';
import { anniversaryData } from '../../data/anniversaryData';

/**
 * Reusable minimal cinematic loading screen.
 */
export function LoadingScreen({ isVisible, progress = 100 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center marble-backdrop px-6"
          role="status"
          aria-live="polite"
          aria-label="Loading experience"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center max-w-md w-full"
          >
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.42em] text-[var(--color-champagne-gold)]/80 mb-5">
              A Private Experience
            </span>

            <h1 className="font-display gold-text-gradient text-3xl sm:text-4xl tracking-[0.28em] font-normal">
              {anniversaryData.projectName}
            </h1>

            <p className="font-serif-editorial italic text-[var(--color-muted-ivory)] text-base sm:text-lg tracking-[0.06em] mt-3">
              {anniversaryData.tagline}
            </p>

            {/* Minimal hairline progress track */}
            <div className="w-48 sm:w-56 h-[1px] bg-[var(--color-gold-hairline)] mt-10 relative overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--color-warm-gold)] via-[var(--color-champagne-soft)] to-[var(--color-champagne-gold)]"
                initial={{ width: '0%' }}
                animate={{ width: `${clamped}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>

            <span className="text-[10px] uppercase tracking-[0.34em] text-[var(--color-subtle-ivory)] mt-4 tabular-nums">
              Preparing {clamped}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
