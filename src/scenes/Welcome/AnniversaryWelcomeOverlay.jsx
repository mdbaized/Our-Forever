
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { welcomeData } from '../../data/welcomeData';
import { useExperienceStore } from '../../store/experienceStore';

// ======================================================
// GOLDEN ORNAMENTAL DIVIDER
// ======================================================

function WelcomeDivider() {
    return (
        <div
            className="mx-auto flex w-full max-w-44 items-center justify-center gap-3"
            aria-hidden="true"
        >
            <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#B58A49]" />

            <span className="h-2 w-2 rotate-45 border border-[#E8C77E] bg-[#B58A49]/50 shadow-[0_0_12px_rgba(232,199,126,0.4)]" />

            <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#B58A49]" />
        </div>
    );
}

// ======================================================
// ANNIVERSARY WELCOME OVERLAY
// ======================================================

export function AnniversaryWelcomeOverlay({
    isLoading = false,
    onBegin,
}) {
    const hasEnteredStory = useExperienceStore(
        (state) => state.hasEnteredStory
    );

    const isWelcomeReady = useExperienceStore(
        (state) => state.isWelcomeReady
    );

    const enterStory = useExperienceStore(
        (state) => state.enterStory
    );

    const handleEnterStory = () => {
        // Start music from the user's click interaction.
        onBegin?.();

        // Enter Chapter I.
        enterStory();
    };

    const shouldReduceMotion = useReducedMotion();

    // Show CTA after portrait assembly.
    // Reduced-motion users can enter immediately.
    const canEnter =
        isWelcomeReady || shouldReduceMotion;

    if (isLoading) return null;

    return (
        <AnimatePresence mode="wait">

            {!hasEnteredStory && (
                <motion.main
                    key="anniversary-welcome"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.9,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="
                        fixed inset-0 z-50
                        flex flex-col
                        items-center
                        justify-between
                        overflow-hidden
                        px-4 sm:px-8
                        text-center
                        pointer-events-none
                    "
                    style={{
                        paddingTop:
                            'calc(48px + var(--safe-top))',
                        paddingBottom:
                            'calc(48px + var(--safe-bottom))',
                    }}
                >
                    {/* ==================================
                        TOP ANNIVERSARY WISH
                    ================================== */}

                    <header className="relative z-10 mx-auto w-full max-w-3xl shrink-0">

                        <motion.p
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: -12 }
                            }
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.9,
                                delay: shouldReduceMotion ? 0 : 0.2,
                            }}
                            className="
                                font-display
                                text-[9px] sm:text-[11px]
                                uppercase
                                tracking-[0.35em]
                                text-[#E8C77E]
                                drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]
                            "
                        >
                            {welcomeData.eyebrow}
                        </motion.p>

                        <WelcomeDivider />

                        <motion.h1
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: 15, scale: 0.97 }
                            }
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 1,
                                delay: shouldReduceMotion ? 0 : 0.35,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="
                                mt-4
                                font-serif-editorial
                                gold-text-gradient
                                text-[clamp(1.5rem,5.5vw,3.6rem)]
                                font-semibold
                                uppercase
                                leading-tight
                                tracking-[0.055em] sm:tracking-[0.1em]
                                drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]
                            "
                        >
                            {welcomeData.heading}
                        </motion.h1>

                        <motion.p
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: 10 }
                            }
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.9,
                                delay: shouldReduceMotion ? 0 : 0.65,
                            }}
                            className="
                                mx-auto mt-3
                                max-w-xl
                                font-serif-editorial
                                text-sm sm:text-lg
                                italic
                                leading-relaxed
                                tracking-[0.025em]
                                text-[#F5EAD5]
                                drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]
                            "
                        >
                            {welcomeData.subtitle}
                        </motion.p>

                        <div className="mt-5">
                            <WelcomeDivider />
                        </div>
                    </header>

                    {/* ==================================
                        BOTTOM ENTRY BUTTON
                    ================================== */}

                    <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-md shrink-0 flex-col items-center">

                        <AnimatePresence mode="wait">
                            {canEnter ? (
                                <motion.button
                                    key="begin-story"
                                    type="button"
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : {
                                                opacity: 0,
                                                y: 18,
                                                scale: 0.96,
                                            }
                                    }
                                    animate={{
                                        opacity: 1,
                                        y: 0,
                                        scale: 1,
                                    }}
                                    exit={{
                                        opacity: 0,
                                        y: 10,
                                    }}
                                    transition={{
                                        duration: shouldReduceMotion ? 0 : 0.85,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    onClick={handleEnterStory}
                                    className="
                                        pointer-events-auto
                                        inline-flex
                                        min-h-[52px]
                                        w-auto max-w-full
                                        touch-manipulation
                                        items-center
                                        justify-center
                                        gap-3
                                        rounded-full
                                        border
                                        border-[#E8C77E]/80
                                        bg-[linear-gradient(135deg,rgba(29,22,14,0.96),rgba(7,7,8,0.92))]
                                        px-7 sm:px-9
                                        py-3
                                        font-display
                                        text-[9px] sm:text-xs
                                        uppercase
                                        tracking-[0.2em] sm:tracking-[0.25em]
                                        text-[#F5EAD5]
                                        shadow-[0_0_25px_rgba(232,199,126,0.16),0_12px_35px_rgba(0,0,0,0.6)]
                                        backdrop-blur-md
                                        transition-colors
                                        hover:border-[#FFF0C2]
                                        hover:text-[#FFF0C2]
                                        active:scale-[0.97]
                                        focus-visible:outline
                                        focus-visible:outline-2
                                        focus-visible:outline-offset-4
                                        focus-visible:outline-[#E8C77E]
                                    "
                                >
                                    <span>
                                        {welcomeData.ctaLabel}
                                    </span>

                                    <span
                                        aria-hidden="true"
                                        className="text-base text-[#E8C77E]"
                                    >
                                        →
                                    </span>
                                </motion.button>
                            ) : (
                                <motion.div
                                    key="portrait-forming"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="
                                        font-serif-editorial
                                        text-xs sm:text-sm
                                        italic
                                        tracking-[0.12em]
                                        text-[#C9A96A]
                                    "
                                    aria-live="polite"
                                >
                                    A beautiful story is taking shape...
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.65 }}
                            transition={{
                                delay: shouldReduceMotion ? 0 : 1,
                            }}
                            className="
                                mt-4
                                font-display
                                text-[8px] sm:text-[9px]
                                uppercase
                                tracking-[0.28em]
                                text-[#BDA77F]
                            "
                        >
                            TWO YEARS · ONE LOVE · FOREVER
                        </motion.p>
                    </div>

                </motion.main>
            )}
        </AnimatePresence>
    );
}

export default AnniversaryWelcomeOverlay;
