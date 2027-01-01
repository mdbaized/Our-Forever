
import { useEffect, useMemo, useState } from 'react';
import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from 'framer-motion';
import { foreverData } from '../../../data/foreverData';
import { CHAPTERS } from '../../../data/sceneConfig';
import { useForeverStore } from '../foreverStore';

// ======================================================
// ANNIVERSARY COUNTDOWN HELPERS
// ======================================================


const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const DEFAULT_TIME_ZONE = 'Asia/Dhaka';

function getAnniversarySchedule(config) {
    if (!config) return null;

    if (
        Number.isInteger(config.month) &&
        Number.isInteger(config.day)
    ) {
        return {
            month: config.month,
            day: config.day,
        };
    }

    if (typeof config.anniversaryDate === 'string') {
        const match = config.anniversaryDate.match(
            /^(\d{4})-(\d{2})-(\d{2})$/
        );

        if (match) {
            return {
                month: Number(match[2]),
                day: Number(match[3]),
            };
        }
    }

    return null;
}

function isValidAnniversaryDate(config) {
    const schedule = getAnniversarySchedule(config);

    if (!schedule) return false;

    const { month, day } = schedule;

    const hour = config.hour ?? 0;
    const minute = config.minute ?? 0;

    if (
        !Number.isInteger(month) ||
        !Number.isInteger(day) ||
        month < 1 ||
        month > 12 ||
        day < 1
    ) {
        return false;
    }

    const maximumDay = new Date(
        Date.UTC(2000, month, 0)
    ).getUTCDate();

    return (
        day <= maximumDay &&
        Number.isInteger(hour) &&
        hour >= 0 &&
        hour <= 23 &&
        Number.isInteger(minute) &&
        minute >= 0 &&
        minute <= 59
    );
}

// Read date/time in a specific IANA timezone.
function getZonedParts(date, timeZone) {
    const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    });

    const parts = formatter.formatToParts(date);

    return Object.fromEntries(
        parts
            .filter((part) => part.type !== 'literal')
            .map((part) => [
                part.type,
                Number(part.value),
            ])
    );
}

// Convert a wall-clock time in the selected timezone to an epoch.

function createZonedDate(
    year,
    month,
    day,
    hour,
    minute,
    timeZone
) {
    // The desired local date/time represented as UTC fields.
    const desiredWallTime = Date.UTC(
        year,
        month - 1,
        day,
        hour,
        minute,
        0,
        0
    );

    let timestamp = desiredWallTime;

    // Convert the desired wall-clock time into the target timezone.
    for (let i = 0; i < 5; i += 1) {
        const parts = getZonedParts(
            new Date(timestamp),
            timeZone
        );

        const representedTime = Date.UTC(
            parts.year,
            parts.month - 1,
            parts.day,
            parts.hour,
            parts.minute,
            parts.second
        );

        // IMPORTANT: Compare against desiredWallTime,
        // not the changing timestamp.
        const adjustment =
            representedTime - desiredWallTime;

        if (adjustment === 0) break;

        timestamp -= adjustment;
    }

    return new Date(timestamp);
}


function createAnniversaryDate(year, config) {
    const schedule = getAnniversarySchedule(config);

    if (!schedule) return null;

    // February 29 falls on February 28 in non-leap years.
    const lastDay = new Date(
        Date.UTC(year, schedule.month, 0)
    ).getUTCDate();

    const day = Math.min(
        schedule.day,
        lastDay
    );

    return createZonedDate(
        year,
        schedule.month,
        day,
        config.hour ?? 0,
        config.minute ?? 0,
        config.timeZone || DEFAULT_TIME_ZONE
    );
}

function calculateCountdown(now, config) {
    if (!isValidAnniversaryDate(config)) {
        return null;
    }

    const timeZone =
        config.timeZone || DEFAULT_TIME_ZONE;

    const localNow = getZonedParts(
        now,
        timeZone
    );

    const todayTarget = createAnniversaryDate(
        localNow.year,
        config
    );

    const isAnniversaryDay =
        localNow.month ===
        getAnniversarySchedule(config).month &&
        localNow.day ===
        getAnniversarySchedule(config).day;

    let target = todayTarget;

    if (
        !isAnniversaryDay &&
        target.getTime() <= now.getTime()
    ) {
        target = createAnniversaryDate(
            localNow.year + 1,
            config
        );
    }

    const difference = Math.max(
        0,
        target.getTime() - now.getTime()
    );

    return {
        isAnniversaryDay,
        target,

        days: Math.floor(difference / DAY),

        hours: Math.floor(
            (difference % DAY) / HOUR
        ),

        minutes: Math.floor(
            (difference % HOUR) / MINUTE
        ),

        seconds: Math.floor(
            (difference % MINUTE) / SECOND
        ),
    };
}

function formatAnniversaryDate(config) {
    if (!isValidAnniversaryDate(config)) {
        return 'Date to be announced';
    }

    const { month, day } =
        getAnniversarySchedule(config);

    return new Intl.DateTimeFormat('en', {
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    }).format(
        new Date(Date.UTC(2000, month - 1, day, 12))
    );
}

function getDisplayValue(value, fallback) {
    if (
        typeof value === 'string' &&
        value.trim() &&
        !value.includes('[')
    ) {
        return value.trim();
    }

    return fallback;
}


// ======================================================
// GOLDEN DIVIDER
// ======================================================

function ForeverDivider({ className = '' }) {
    return (
        <div
            className={`flex w-full items-center justify-center gap-3 ${className}`}
            aria-hidden="true"
        >
            <span className="h-px w-12 sm:w-16 bg-linear-to-r from-transparent to-[#B58A49]" />

            <span className="h-2 w-2 rotate-45 border border-[#E8C77E] bg-[#B58A49]/40" />

            <span className="h-px w-12 sm:w-16 bg-linear-to-l from-transparent to-[#B58A49]" />
        </div>
    );
}

// ======================================================
// GOLDEN BUTTON
// ======================================================

function ForeverButton({
    children,
    onClick,
    secondary = false,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`
                inline-flex min-h-12 min-w-0 shrink-0
                touch-manipulation
                items-center justify-center
                rounded-full px-6 py-3 sm:px-9
                font-display text-[9px] sm:text-xs
                uppercase tracking-[0.15em] sm:tracking-[0.2em]
                transition-all duration-300
                active:scale-[0.97]
                ${secondary
                    ? 'border border-[#B58A49]/60 bg-black/35 text-[#E8D4AD] hover:border-[#E8C77E]'
                    : 'border border-[#E8C77E] bg-linear-to-r from-[#755020] via-[#C49A51] to-[#755020] text-[#130F09] shadow-[0_8px_30px_rgba(181,138,73,0.2)] hover:brightness-110'
                }
            `}
        >
            {children}
        </button>
    );
}

// ======================================================
// ANIMATED STAGE CONTENT
// ======================================================

function StageContent({
    children,
    stage,
    className = '',
    style,
}) {
    return (
        <motion.section
            key={stage}
            initial={{
                opacity: 0,
                y: 22,
                scale: 0.99,
            }}
            animate={{
                opacity: 1,
                y: 0,
                scale: 1,
            }}
            exit={{
                opacity: 0,
                y: -16,
                scale: 0.99,
            }}
            transition={{
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
            }}
            className={`
                absolute inset-0
                flex w-full flex-col
                items-center
                text-center
                ${className}
            `}
            style={style}
        >
            {children}
        </motion.section>
    );
}

// ======================================================
// CENTERED GOLDEN HEART EMBLEM
// ======================================================

function GoldenHeart({ size = 'large' }) {
    const shouldReduceMotion = useReducedMotion();

    const dimensions =
        size === 'small'
            ? 'h-14 w-14'
            : 'h-16 w-16 sm:h-24 sm:w-24';

    return (
        <motion.div
            animate={
                shouldReduceMotion
                    ? { scale: 1, opacity: 1 }
                    : {
                        scale: [1, 1.07, 1],
                        opacity: [0.84, 1, 0.84],
                    }
            }
            transition={
                shouldReduceMotion
                    ? { duration: 0 }
                    : {
                        duration: 2.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }
            }
            className={`
                relative mx-auto flex shrink-0
                items-center justify-center
                rounded-full
                border border-[#E8C77E]/70
                bg-[radial-gradient(circle_at_center,rgba(232,199,126,0.28)_0%,rgba(181,138,73,0.13)_45%,rgba(7,7,8,0.2)_100%)]
                shadow-[0_0_24px_rgba(232,199,126,0.22),0_0_65px_rgba(201,169,106,0.2),inset_0_0_20px_rgba(232,199,126,0.12)]
                ${dimensions}
            `}
        >
            <div className="absolute inset-1 rounded-full border border-[#E8C77E]/30" />

            <svg
                viewBox="0 0 100 100"
                className="relative h-[58%] w-[58%] overflow-visible drop-shadow-[0_0_12px_rgba(232,199,126,0.75)]"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient
                        id="forever-heart-gold"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                    >
                        <stop offset="0%" stopColor="#FFF0C7" />
                        <stop offset="45%" stopColor="#E8C77E" />
                        <stop offset="100%" stopColor="#A87939" />
                    </linearGradient>
                </defs>

                <path
                    d="M50 86 C40 75 12 54 12 32 C12 12 39 6 50 27 C61 6 88 12 88 32 C88 54 60 75 50 86Z"
                    fill="url(#forever-heart-gold)"
                    stroke="#FFF0C7"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
            </svg>
        </motion.div>
    );
}


// ======================================================
// ANNIVERSARY COUNTDOWN
// ======================================================

function AnniversaryCountdown() {
    const anniversary = foreverData.anniversary;

    const [now, setNow] = useState(
        () => new Date()
    );

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(new Date());
        }, SECOND);

        return () => {
            window.clearInterval(interval);
        };
    }, []);

    const countdown = useMemo(
        () => calculateCountdown(now, anniversary),
        [now, anniversary]
    );

    const recipient = getDisplayValue(
        anniversary.recipientName,
        'My Love'
    );

    const sender = getDisplayValue(
        anniversary.senderName,
        'Forever Yours'
    );

    const units = countdown
        ? [
            { label: 'Days', value: countdown.days },
            { label: 'Hours', value: countdown.hours },
            { label: 'Minutes', value: countdown.minutes },
            { label: 'Seconds', value: countdown.seconds },
        ]
        : [];

    const optionalDetails = [
        {
            label: 'Reception',
            value: anniversary.receptionName,
        },
        {
            label: 'Venue',
            value: anniversary.receptionVenue,
        },
        {
            label: 'Date',
            value: anniversary.receptionDate,
        },
        {
            label: 'Details',
            value: anniversary.receptionDetails,
        },
    ].filter(
        (item) =>
            typeof item.value === 'string' &&
            item.value.trim() &&
            !item.value.includes('[')
    );

    const specialMessage =
        typeof anniversary.specialMessage === 'string'
            ? anniversary.specialMessage.trim()
            : '';

    return (
        <section className="mx-auto w-full max-w-xl">
            <div className="relative overflow-hidden rounded-2xl border border-[#B58A49]/50 bg-linear-to-br from-[#17120D]/95 via-[#100E0C]/95 to-[#21170E]/95 p-4 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.6)]">

                <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#B58A49]/20" />

                <div className="relative z-10">

                    {/* Anniversary heading */}

                    <p className="font-display text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-[#C9A96A]">
                        {anniversary.heading}
                    </p>

                    {/* Recipient */}

                    <h3 className="mt-3 font-serif-editorial text-xl sm:text-3xl text-[#E8D4AD]">
                        {recipient}
                    </h3>

                    <ForeverDivider className="my-4" />

                    {/* Anniversary date */}

                    <p className="font-display text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#BDA77F]">
                        ANNIVERSARY DATE
                    </p>

                    <p className="mt-2 font-serif-editorial text-lg sm:text-xl italic text-[#E8D4AD]">
                        {formatAnniversaryDate(anniversary)}
                    </p>

                    <div className="my-5 h-px bg-[#B58A49]/25" />

                    {/* Countdown title */}

                    <p className="mb-5 font-display text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-[#C9A96A]">
                        {anniversary.countdownTitle}
                    </p>

                    {/* Countdown */}

                    {countdown ? (
                        countdown.isAnniversaryDay ? (
                            <motion.p
                                initial={{
                                    opacity: 0,
                                    scale: 0.92,
                                }}
                                animate={{
                                    opacity: 1,
                                    scale: 1,
                                }}
                                className="font-serif-editorial text-xl sm:text-2xl italic text-[#F1D69B]"
                                aria-live="polite"
                            >
                                {anniversary.anniversaryDayMessage}
                            </motion.p>
                        ) : (
                            <div
                                className="grid grid-cols-4 gap-1.5 sm:gap-3"
                                aria-live="polite"
                            >
                                {units.map((unit) => (
                                    <div
                                        key={unit.label}
                                        className="min-w-0 rounded-xl border border-[#B58A49]/30 bg-black/35 px-1 py-3 sm:px-2 sm:py-4"
                                    >
                                        <p className="font-display text-lg sm:text-3xl tabular-nums text-[#E8C77E]">
                                            {String(unit.value).padStart(2, '0')}
                                        </p>

                                        <p className="mt-1 font-display text-[7px] sm:text-[9px] uppercase tracking-[0.08em] sm:tracking-wider text-[#BDA77F]">
                                            {unit.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : (
                        <div className="rounded-xl border border-dashed border-[#B58A49]/35 bg-black/25 px-4 py-6">
                            <p className="font-serif-editorial text-base italic text-[#E8D4AD]">
                                Our special date is waiting to be added.
                            </p>

                            <p className="mt-2 text-[10px] text-[#A99573]">
                                Set the anniversary date in foreverData.js.
                            </p>
                        </div>
                    )}

                    {/* Optional reception details */}

                    {optionalDetails.length > 0 && (
                        <div className="mt-5 space-y-2 border-t border-[#B58A49]/25 pt-4 text-left">
                            {optionalDetails.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex flex-wrap items-start gap-2 text-xs"
                                >
                                    <span className="min-w-16 font-display text-[9px] uppercase tracking-wider text-[#C9A96A]">
                                        {item.label}
                                    </span>

                                    <span className="font-serif-editorial text-sm text-[#E8D4AD]">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Personal anniversary message */}

                    {specialMessage && (
                        <motion.div
                            initial={{
                                opacity: 0,
                                y: 12,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            transition={{
                                duration: 0.8,
                            }}
                            className="mt-6 border-t border-[#B58A49]/25 pt-6"
                        >
                            <ForeverDivider className="mb-5" />

                            <p className="mx-auto max-w-lg font-serif-editorial text-sm sm:text-base italic leading-[1.9] tracking-[0.015em] text-[#F5EAD5] text-center">
                                {specialMessage}
                            </p>

                            <ForeverDivider className="mt-5" />
                        </motion.div>
                    )}

                    <div className="my-5 h-px bg-[#B58A49]/25" />

                    {/* Sender signature */}

                    <p className="font-serif-editorial text-sm italic text-[#BDA77F]">
                        {sender}
                    </p>

                    {/* Footer */}

                    <p className="mt-4 font-display text-[9px] uppercase tracking-[0.2em] text-[#C9A96A]">
                        {anniversary.footer}
                    </p>

                </div>
            </div>
        </section>
    );
}

// ======================================================
// MAIN FOREVER OVERLAY
// ======================================================

export function ForeverOverlay({ isLoading = false }) {
    const stage = useForeverStore(
        (state) => state.stage
    );

    const setStage = useForeverStore(
        (state) => state.setStage
    );

    const setFinaleActivated = useForeverStore(
        (state) => state.setFinaleActivated
    );

    const reset = useForeverStore(
        (state) => state.reset
    );

    const data = foreverData;

    const handleFinale = () => {
        setFinaleActivated(true);
        setStage('complete');
    };

    const handleReplay = () => {
        reset();
    };

    if (isLoading) {
        return null;
    }

    return (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">

            <AnimatePresence
                mode="wait"
                initial={false}
            >

                {/* ======================================
                    STAGE 1 — THE FINAL JOURNEY
                ====================================== */}

                {stage === 'journey' && (
                    <StageContent
                        stage="journey"
                        className="pointer-events-none justify-between px-4 sm:px-8"
                        style={{
                            paddingTop: 'calc(88px + var(--safe-top))',
                            paddingBottom: 'calc(86px + var(--safe-bottom))',
                        }}
                    >
                        <header className="mx-auto w-full max-w-2xl shrink-0">

                            <p className="font-display text-[9px] sm:text-[10px] uppercase tracking-[0.34em] text-[#D4B779]">
                                CHAPTER VIII · FOREVER
                            </p>

                            <ForeverDivider className="my-4" />

                            <motion.h1
                                initial={{
                                    opacity: 0,
                                    y: 12,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    delay: 0.25,
                                    duration: 0.8,
                                }}
                                className="font-display gold-text-gradient text-3xl sm:text-5xl uppercase tracking-[0.1em] sm:tracking-[0.16em] leading-tight"
                            >
                                STILL ONLY THE START
                            </motion.h1>

                            <p className="mt-4 font-serif-editorial text-sm sm:text-xl italic leading-relaxed text-[#E8D4AD]">
                                {data.intro.subtitle}
                            </p>

                            <ForeverDivider className="mt-5" />
                        </header>

                        <div className="pointer-events-auto mx-auto w-full max-w-md shrink-0">

                            <p className="mb-5 font-serif-editorial text-sm sm:text-base italic leading-relaxed text-[#DCC79E]">
                                {data.finalJourney.message}
                            </p>

                            <ForeverButton
                                onClick={() => setStage('palace')}
                            >
                                ENTER THE INFINITY PALACE
                            </ForeverButton>
                        </div>
                    </StageContent>
                )}

                {/* ======================================
                    STAGE 2 — INFINITY PALACE
                ====================================== */}

                {stage === 'palace' && (
                    <StageContent
                        stage="palace"
                        className="pointer-events-none justify-between px-4 sm:px-8"
                        style={{
                            paddingTop: 'calc(100px + var(--safe-top))',
                            paddingBottom: 'calc(86px + var(--safe-bottom))',
                        }}
                    >
                        <header className="mx-auto w-full max-w-2xl shrink-0">

                            <p className="font-display text-[9px] sm:text-[10px] uppercase tracking-[0.35em] text-[#C9A96A]">
                                BEYOND EVERY MOMENT
                            </p>

                            <h2 className="mt-3 font-display gold-text-gradient text-3xl sm:text-6xl uppercase tracking-[0.13em] sm:tracking-[0.17em]">
                                {data.infinityPalace.title}
                            </h2>

                            <ForeverDivider className="my-4" />

                            <p className="font-serif-editorial text-sm sm:text-xl italic text-[#E8D4AD]">
                                {data.infinityPalace.subtitle}
                            </p>
                        </header>

                        <div className="pointer-events-auto mx-auto w-full max-w-md shrink-0">

                            <p className="mb-5 font-serif-editorial text-xs sm:text-sm italic text-[#DCC79E]">
                                Two hearts. One endless story.
                            </p>

                            <ForeverButton
                                onClick={() => setStage('recap')}
                            >
                                CONTINUE TO OUR JOURNEY
                            </ForeverButton>
                        </div>
                    </StageContent>
                )}

                {/* ======================================
                    STAGE 3 — EIGHT CHAPTER TIMELINE
                ====================================== */}

                {stage === 'recap' && (
                    <motion.section
                        key="recap"
                        initial={{
                            opacity: 0,
                            y: 20,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                        }}
                        exit={{
                            opacity: 0,
                            y: -15,
                        }}
                        transition={{
                            duration: 0.65,
                        }}
                        className="pointer-events-auto absolute inset-0 overflow-y-auto overscroll-contain px-4"
                        style={{
                            paddingTop: 'calc(86px + var(--safe-top))',
                            paddingBottom: 'calc(100px + var(--safe-bottom))',
                            WebkitOverflowScrolling: 'touch',
                        }}
                    >
                        <div className="mx-auto w-full max-w-4xl py-5">

                            <header className="mb-7 text-center">

                                <p className="font-display text-[9px] sm:text-[10px] uppercase tracking-[0.34em] text-[#C9A96A]">
                                    {data.journeyRecap.eyebrow}
                                </p>

                                <h2 className="mt-3 font-display gold-text-gradient text-2xl sm:text-4xl uppercase tracking-[0.09em] sm:tracking-[0.13em]">
                                    {data.journeyRecap.title}
                                </h2>

                                <p className="mx-auto mt-3 max-w-lg font-serif-editorial text-sm sm:text-base italic leading-relaxed text-[#DCC79E]">
                                    {data.journeyRecap.subtitle}
                                </p>

                                <ForeverDivider className="mt-5" />
                            </header>

                            <div className="relative">

                                <div className="absolute bottom-4 left-3 top-4 w-px bg-linear-to-b from-transparent via-[#B58A49] to-transparent md:hidden" />

                                <div className="absolute bottom-4 left-1/2 top-4 hidden w-px -translate-x-1/2 bg-linear-to-b from-transparent via-[#B58A49] to-transparent md:block" />

                                <div className="grid grid-cols-1 gap-4 pl-8 md:grid-cols-2 md:gap-x-8 md:gap-y-5 md:pl-0">

                                    {CHAPTERS.map((chapter, index) => {
                                        const isLeft = index % 2 === 0;

                                        return (
                                            <motion.article
                                                key={chapter.id}
                                                initial={{
                                                    opacity: 0,
                                                    y: 18,
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    y: 0,
                                                }}
                                                transition={{
                                                    delay: index * 0.065,
                                                    duration: 0.45,
                                                }}
                                                className={`
                                                    relative min-w-0
                                                    rounded-xl border border-[#B58A49]/35
                                                    bg-linear-to-br from-[#17120F]/95 to-[#0A0908]/95
                                                    px-4 py-4 sm:px-5
                                                    text-left
                                                    shadow-[0_8px_25px_rgba(0,0,0,0.25)]
                                                    ${isLeft ? 'md:mr-4' : 'md:ml-4'}
                                                `}
                                            >
                                                <span
                                                    className={`
                                                        absolute top-5
                                                        flex h-4 w-4 items-center justify-center
                                                        rounded-full border border-[#E8C77E]
                                                        bg-[#17120D]
                                                        shadow-[0_0_12px_rgba(232,199,126,0.3)]
                                                        ${isLeft
                                                            ? '-left-8 md:-right-6 md:left-auto'
                                                            : '-left-8 md:-left-6 md:right-auto'
                                                        }
                                                    `}
                                                >
                                                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8C77E]" />
                                                </span>

                                                <div className="flex min-w-0 items-center gap-3">

                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B58A49]/60 bg-[#B58A49]/10 font-display text-sm text-[#E8C77E]">
                                                        {chapter.number}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-display text-[8px] uppercase tracking-[0.2em] text-[#A99573]">
                                                            CHAPTER {chapter.number}
                                                        </p>

                                                        <h3 className="mt-1 font-serif-editorial text-sm sm:text-base text-[#E8D4AD]">
                                                            {chapter.title}
                                                        </h3>

                                                        <p className="mt-1 text-[10px] sm:text-xs leading-relaxed text-[#A99573]">
                                                            {chapter.subtitle}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.article>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="mt-8 flex justify-center">
                                <ForeverButton
                                    onClick={() => setStage('promise')}
                                >
                                    {data.journeyRecap.buttonLabel}
                                </ForeverButton>
                            </div>
                        </div>
                    </motion.section>
                )}

                {/* ======================================
                    STAGE 4 — ROYAL IVORY PROMISE LETTER
                ====================================== */}

                {stage === 'promise' && (
                    <motion.section
                        key="promise"
                        initial={{
                            opacity: 0,
                            y: 20,
                            scale: 0.99,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                        }}
                        exit={{
                            opacity: 0,
                            y: -15,
                        }}
                        transition={{
                            duration: 0.7,
                        }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-y-auto overscroll-contain px-3 sm:px-5"
                        style={{
                            paddingTop: 'calc(86px + var(--safe-top))',
                            paddingBottom: 'calc(100px + var(--safe-bottom))',
                            WebkitOverflowScrolling: 'touch',
                        }}
                    >
                        <article className="pointer-events-auto relative my-auto max-h-[calc(100dvh-175px)] w-[92vw] max-w-165 overflow-y-auto overscroll-contain rounded-lg border-2 border-[#B58A49]/70 bg-linear-to-br from-[#F8F0E2] via-[#F5EAD5] to-[#E9D9BD] px-5 py-7 sm:px-10 sm:py-10 text-center shadow-[0_30px_100px_rgba(0,0,0,0.65)]">

                            <div className="pointer-events-none absolute inset-2 rounded-md border border-[#B58A49]/35" />

                            <div className="pointer-events-none absolute left-3 top-3 h-7 w-7 border-l border-t border-[#A9854F]/70" />

                            <div className="pointer-events-none absolute right-3 top-3 h-7 w-7 border-r border-t border-[#A9854F]/70" />

                            <div className="pointer-events-none absolute bottom-3 left-3 h-7 w-7 border-b border-l border-[#A9854F]/70" />

                            <div className="pointer-events-none absolute bottom-3 right-3 h-7 w-7 border-b border-r border-[#A9854F]/70" />

                            <div className="relative z-10">

                                <p className="font-display text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-[#8A693C]">
                                    {data.promise.eyebrow}
                                </p>

                                <ForeverDivider className="my-5" />

                                <h2 className="font-display text-xl sm:text-3xl uppercase tracking-[0.07em] sm:tracking-[0.1em] text-[#382716]">
                                    {data.promise.title}
                                </h2>

                                <div className="mx-auto my-6 h-px w-16 bg-[#A9854F]/70" />

                                <p className="whitespace-pre-line font-serif-editorial text-[15px] sm:text-[17px] leading-[1.8] text-[#3E2D1C]">
                                    {data.promise.message}
                                </p>

                                <ForeverDivider className="my-6" />

                                <div className="flex flex-wrap items-center justify-center gap-3">

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#B58A49] bg-[radial-gradient(circle_at_32%_25%,#F1D69B,#B58A49_55%,#6C4724)] shadow-[inset_0_2px_5px_rgba(255,255,255,0.3),0_4px_10px_rgba(0,0,0,0.2)]">
                                        <span className="font-display text-[10px] font-semibold tracking-wider text-[#FFF1D0]">
                                            {data.anniversary.initials || 'B & M'}
                                        </span>
                                    </div>

                                    <p className="font-serif-editorial text-lg italic text-[#62452B]">
                                        {data.promise.signature}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setStage('final')}
                                    className="mt-8 min-h-12 touch-manipulation rounded-full border border-[#896436] bg-[#3A2715] px-7 py-3 font-display text-[9px] sm:text-xs uppercase tracking-[0.17em] text-[#F1D9A7] transition-all hover:bg-[#51391F] active:scale-[0.97]"
                                >
                                    CONTINUE TO FINALE
                                </button>

                            </div>
                        </article>
                    </motion.section>
                )}

                {/* ======================================
                    STAGE 5 — FINAL EMOTIONAL REVEAL
                ====================================== */}

                {stage === 'final' && (
                    <StageContent
                        stage="final"
                        className="
                            pointer-events-auto
                            justify-between
                            overflow-y-auto
                            overscroll-contain
                            px-4 sm:px-8
                        "
                        style={{
                            paddingTop: 'calc(82px + var(--safe-top))',
                            paddingBottom: 'calc(94px + var(--safe-bottom))',
                            WebkitOverflowScrolling: 'touch',
                            background:
                                'radial-gradient(ellipse at center, rgba(7,7,8,0.88) 0%, rgba(7,7,8,0.45) 60%, transparent 100%)',
                        }}
                    >
                        <header className="mx-auto flex w-full max-w-2xl shrink-0 flex-col items-center text-center">

                            <GoldenHeart />

                            <motion.p
                                initial={{
                                    opacity: 0,
                                    y: 14,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    delay: 0.3,
                                    duration: 0.75,
                                }}
                                className="
                                    mt-5 sm:mt-7
                                    max-w-xl
                                    font-serif-editorial
                                    text-base sm:text-2xl
                                    italic leading-relaxed
                                    text-[#F0DDBA]
                                    drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]
                                "
                            >
                                {data.finalReveal.firstMessage}
                            </motion.p>

                            <motion.p
                                initial={{
                                    opacity: 0,
                                    y: 14,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    delay: 0.9,
                                    duration: 0.75,
                                }}
                                className="
                                    mt-3 sm:mt-5
                                    max-w-xl
                                    font-serif-editorial
                                    text-sm sm:text-lg
                                    italic leading-relaxed
                                    tracking-[0.035em]
                                    text-[#E8D4AD]
                                    drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]
                                "
                            >
                                {data.finalReveal.secondMessage}
                            </motion.p>

                            <ForeverDivider className="my-5 sm:my-7" />

                            <motion.h2
                                initial={{
                                    opacity: 0,
                                    y: 12,
                                    scale: 0.96,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                transition={{
                                    delay: 1.45,
                                    duration: 0.85,
                                }}
                                className="
                                    max-w-full
                                    font-serif-editorial
                                    font-semibold
                                    gold-text-gradient
                                    text-2xl sm:text-5xl
                                    uppercase
                                    leading-tight
                                    tracking-[0.055em] sm:tracking-[0.1em]
                                    drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]
                                "
                            >
                                {data.finalReveal.title}
                            </motion.h2>

                            <motion.p
                                initial={{
                                    opacity: 0,
                                    y: 8,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    delay: 1.9,
                                    duration: 0.7,
                                }}
                                className="
                                    mt-3
                                    font-serif-editorial
                                    text-sm sm:text-base
                                    italic
                                    tracking-[0.07em]
                                    text-[#F5EAD5]
                                    drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]
                                "
                            >
                                {data.finalReveal.subtitle}
                            </motion.p>
                        </header>

                        <div className="pointer-events-auto mx-auto w-full max-w-md shrink-0 pt-5 text-center">
                            <ForeverButton onClick={handleFinale}>
                                STAY WITH ME FOREVER
                            </ForeverButton>
                        </div>
                    </StageContent>
                )}

                {/* ======================================
                    STAGE 6 — ANNIVERSARY FINALE
                ====================================== */}

                {stage === 'complete' && (
                    <motion.section
                        key="complete"
                        initial={{
                            opacity: 0,
                        }}
                        animate={{
                            opacity: 1,
                        }}
                        exit={{
                            opacity: 0,
                        }}
                        transition={{
                            duration: 0.9,
                        }}
                        className="pointer-events-auto absolute inset-0 overflow-y-auto overscroll-contain px-4"
                        style={{
                            paddingTop: 'calc(86px + var(--safe-top))',
                            paddingBottom: 'calc(100px + var(--safe-bottom))',
                            WebkitOverflowScrolling: 'touch',
                        }}
                    >
                        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center justify-center py-5 text-center">

                            <GoldenHeart size="small" />

                            <motion.h2
                                initial={{
                                    opacity: 0,
                                    y: 12,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    delay: 0.2,
                                    duration: 0.8,
                                }}
                                className="mt-5 font-display gold-text-gradient text-xl sm:text-4xl uppercase tracking-[0.09em] sm:tracking-[0.15em] leading-relaxed"
                            >
                                {data.finalReveal.completedMessage}
                            </motion.h2>

                            <ForeverDivider className="my-6" />

                            <AnniversaryCountdown />

                            <p className="mt-6 font-serif-editorial text-xs sm:text-sm italic text-[#DCC79E]">
                                {data.finalReveal.subtitle}
                            </p>

                            <button
                                type="button"
                                onClick={handleReplay}
                                className="mt-7 min-h-12 touch-manipulation rounded-full border border-[#B58A49]/50 bg-black/35 px-7 py-3 font-display text-[9px] uppercase tracking-[0.18em] text-[#CDB78C] transition-all hover:border-[#E8C77E] hover:text-[#E8D4AD] active:scale-[0.97]"
                            >
                                REPLAY CHAPTER VIII
                            </button>

                        </div>
                    </motion.section>
                )}

            </AnimatePresence>
        </div>
    );
}

export default ForeverOverlay;
