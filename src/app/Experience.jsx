
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

import { anniversaryData } from '../data/anniversaryData';

import { useExperienceStore } from '../store/experienceStore';
import { useExperienceShortcuts } from '../hooks/useExperienceShortcuts';

import { ExperienceCanvas } from '../components/canvas/ExperienceCanvas';
import { LoadingScreen } from '../components/loading/LoadingScreen';
import { NavigationHeader } from '../components/navigation/NavigationHeader';
import { ChapterMenu } from '../components/navigation/ChapterMenu';
import { ControlPanel } from '../components/controls/ControlPanel';

import { animationManager } from '../systems/animation/animationManager';

// ======================================================
// ORNAMENTAL SVG DIVIDER
// ======================================================

function OrnamentalDivider({ className = '' }) {
  return (
    <svg
      viewBox="0 0 180 22"
      className={`w-full max-w-45 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="
          M5 11
          H61
          C72 11 76 4 90 4
          C104 4 108 11 119 11
          H175
        "
        stroke="#A9854F"
        strokeWidth="1"
        strokeLinecap="round"
      />

      <path
        d="
          M5 11
          C15 11 18 5 24 5
          C29 5 32 11 38 11
          M142 11
          C148 11 151 5 156 5
          C162 5 165 11 175 11
        "
        stroke="#B58A49"
        strokeWidth="0.8"
      />

      <path
        d="M90 3 L98 11 L90 19 L82 11 Z"
        stroke="#C89D4C"
        strokeWidth="1"
        fill="#D6B36B"
        fillOpacity="0.35"
      />

      <circle cx="61" cy="11" r="2" fill="#B58A49" />
      <circle cx="119" cy="11" r="2" fill="#B58A49" />
    </svg>
  );
}

// ======================================================
// PARCHMENT CORNER DECORATION
// ======================================================

function ParchmentCorners() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      <span className="
        absolute left-4 top-4
        h-7 w-7
        border-l border-t
        border-[#A9854F]/75
      " />

      <span className="
        absolute right-4 top-4
        h-7 w-7
        border-r border-t
        border-[#A9854F]/75
      " />

      <span className="
        absolute bottom-4 left-4
        h-7 w-7
        border-b border-l
        border-[#A9854F]/75
      " />

      <span className="
        absolute bottom-4 right-4
        h-7 w-7
        border-b border-r
        border-[#A9854F]/75
      " />

      {/* Small ornamental corner accents */}

      <svg
        viewBox="0 0 70 70"
        className="absolute left-4 top-4 h-12 w-12 opacity-35"
        fill="none"
      >
        <path
          d="M2 34 C14 34 16 16 34 16 C34 5 45 4 52 13"
          stroke="#9A713C"
          strokeWidth="1.2"
        />
        <path
          d="M8 42 C24 42 22 24 42 24"
          stroke="#9A713C"
          strokeWidth="1"
        />
        <circle cx="52" cy="13" r="2.5" fill="#B58A49" />
      </svg>

      <svg
        viewBox="0 0 70 70"
        className="absolute bottom-4 right-4 h-12 w-12 rotate-180 opacity-35"
        fill="none"
      >
        <path
          d="M2 34 C14 34 16 16 34 16 C34 5 45 4 52 13"
          stroke="#9A713C"
          strokeWidth="1.2"
        />
        <path
          d="M8 42 C24 42 22 24 42 24"
          stroke="#9A713C"
          strokeWidth="1"
        />
        <circle cx="52" cy="13" r="2.5" fill="#B58A49" />
      </svg>
    </div>
  );
}

// ======================================================
// LUXURY CRIMSON & GOLD WAX SEAL
// ======================================================

function WaxSeal() {
  return (
    <div
      className="
        relative z-20
        flex h-24 w-full shrink-0
        items-center justify-center
        md:h-auto md:min-h-120
        md:w-22
      "
      aria-label="B and M wax seal"
    >
      {/* Crimson brocade ribbon */}

      <div
        className="
          absolute
          left-2 right-2 top-1/2
          h-4
          -translate-y-1/2
          border-y border-[#C89D4C]/90
          bg-linear-to-r
          from-[#3D1820]
          via-[#8B3A3A]
          to-[#3D1820]
          shadow-[0_2px_8px_rgba(0,0,0,0.45)]

          md:left-1/2
          md:right-auto
          md:top-3
          md:bottom-3
          md:h-auto
          md:w-5
          md:-translate-x-1/2
          md:translate-y-0
          md:border-x
          md:border-y-0
          md:bg-linear-to-b
          md:from-[#3D1820]
          md:via-[#8B3A3A]
          md:to-[#3D1820]
        "
      />

      {/* Metallic bronze-gold wax seal */}

      <div
        className="
          relative z-10
          flex
          h-19.5 w-19.5
          shrink-0
          items-center justify-center
          rounded-full
          border-[3px]
          border-[#C89D4C]
          bg-[radial-gradient(circle_at_32%_25%,#D6B36B_0%,#9E6845_22%,#8B3A3A_55%,#421C24_100%)]
          shadow-[0_8px_20px_rgba(0,0,0,0.65),inset_0_3px_7px_rgba(255,226,168,0.4),inset_0_-5px_10px_rgba(0,0,0,0.35)]
          md:h-20.5
          md:w-20.5
        "
      >
        {/* Outer engraved ring */}

        <div
          className="
            absolute inset-1.25
            rounded-full
            border border-[#F0D39A]/80
            shadow-[inset_0_0_5px_rgba(255,226,168,0.25)]
          "
        />

        {/* Inner engraved ring */}

        <div
          className="
            absolute inset-2.5
            rounded-full
            border border-[#C89D4C]/80
          "
        />

        {/* Monogram */}

        <span
          className="
            relative z-10
            font-display
            text-[#FFF0CF]
            text-[17px]
            font-semibold
            tracking-[0.12em]
            drop-shadow-[0_2px_3px_rgba(0,0,0,0.7)]
          "
        >
          B & M
        </span>

        {/* Top jewel */}

        <span
          className="
            absolute
            top-2
            h-1.5 w-1.5
            rounded-full
            bg-[#FFE2A8]
            shadow-[0_0_5px_#FFE2A8]
          "
        />
      </div>
    </div>
  );
}

// ======================================================
// ROYAL IVORY PARCHMENT MESSAGE PAGE
// ======================================================

function MessagePage({
  number,
  category,
  title,
  message,
  signature,
  isLeft,
  delay,
}) {
  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 32,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 1,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        relative
        min-w-0
        min-h-102.5
        sm:min-h-110
        md:min-h-120
        overflow-hidden
        rounded-[5px]
        border
        border-[#B58A49]/75
        bg-linear-to-br
        from-[#F7EFE2]
        via-[#F2E6D2]
        to-[#E8D8BE]
        p-8
        sm:p-10
        md:p-12
        flex
        flex-col
      "
      style={{
        boxShadow: isLeft
          ? `
            inset -18px 0 25px rgba(81,53,27,0.14),
            0 5px 18px rgba(0,0,0,0.28)
          `
          : `
            inset 18px 0 25px rgba(81,53,27,0.14),
            0 5px 18px rgba(0,0,0,0.28)
          `,
      }}
    >
      <ParchmentCorners />

      {/* Paper texture / inner tint */}

      <div
        className="
          absolute inset-0
          pointer-events-none
          opacity-[0.12]
        "
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 3px,
              rgba(130,95,48,0.08) 4px
            )
          `,
        }}
      />

      {/* Page content */}

      <div className="relative z-10 flex h-full flex-1 flex-col">

        {/* Eyebrow */}

        <p
          className="
            font-display
            text-[#8A6D43]
            text-[9px]
            sm:text-[10px]
            tracking-[0.3em]
            uppercase
            mb-5
          "
        >
          {number} · {category}
        </p>

        {/* Decorative divider */}

        <OrnamentalDivider className="mb-4" />

        {/* Page title */}

        <h3
          className="
            font-serif-editorial
            font-semibold
            text-[#2C1E12]
            text-xl
            sm:text-2xl
            leading-snug
            tracking-wide
            uppercase
          "
        >
          {title}
        </h3>

        <div
          className="
            mt-5 mb-5
            h-px
            w-16
            bg-[#A9854F]/75
          "
        />

        {/* Original anniversary message */}

        <p
          className="
            font-serif-editorial
            text-[#332518]
            text-[13px]
            sm:text-sm
            md:text-[13px]
            lg:text-sm
            leading-[1.9]
            tracking-[0.015em]
          "
        >
          {message}
        </p>

        {/* Signature */}

        <div className="mt-auto pt-7">

          <OrnamentalDivider className="mb-4 opacity-80" />

          <p
            className="
              text-center
              font-serif-editorial
              italic
              text-[#4A3520]
              text-base
              sm:text-lg
              tracking-wide
            "
          >
            {signature}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

// ======================================================
// MAIN EXPERIENCE
// ======================================================

export function Experience() {
  const [canvasReady, setCanvasReady] = useState(false);
  const [progress, setProgress] = useState(20);

  // ZUSTAND STATES

  const isLoading = useExperienceStore((s) => s.isLoading);
  const setIsLoading = useExperienceStore((s) => s.setIsLoading);
  const currentChapter = useExperienceStore((s) => s.currentChapter);
  const isPaused = useExperienceStore((s) => s.isPaused);

  // KEYBOARD SHORTCUTS

  useExperienceShortcuts();

  // GSAP PAUSE / RESUME

  useEffect(() => {
    animationManager.setPaused(isPaused);
  }, [isPaused]);

  // LOADING PROGRESS

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }

        const target = canvasReady ? 100 : 84;

        return Math.min(
          target,
          prev + (canvasReady ? 24 : 16)
        );
      });
    }, 120);

    return () => window.clearInterval(timer);
  }, [canvasReady]);

  // LOADING FALLBACK

  useEffect(() => {
    const fallback = window.setTimeout(() => {
      setProgress(100);
    }, 1400);

    return () => window.clearTimeout(fallback);
  }, []);

  // FINISH LOADING

  useEffect(() => {
    if (progress >= 100) {
      const done = window.setTimeout(() => {
        setIsLoading(false);
      }, 320);

      return () => window.clearTimeout(done);
    }
  }, [progress, setIsLoading]);

  // CHAPTER CONDITIONS

  const isInvitationChapter = currentChapter === 0;
  const isGrandEntranceChapter = currentChapter === 1;
  const isSpecialMessageChapter = currentChapter === 2;
  const isLoveStoryChapter = currentChapter === 3;

  return (
    <main
      className="
        relative
        isolate
        h-full min-h-dvh
        w-full
        overflow-hidden
        bg-obsidian
        text-ivory
      "
    >
      {/* 3D EXPERIENCE CANVAS */}

      <ExperienceCanvas
        onReady={() => setCanvasReady(true)}
      />

      {/* AMBIENT VIGNETTE */}

      <div
        className="
          fixed inset-0
          z-5
          ambient-vignette
          pointer-events-none
        "
        aria-hidden="true"
      />

      {/* GENERAL CHAPTER HERO */}

      {!isInvitationChapter &&
        !isSpecialMessageChapter &&
        !isLoveStoryChapter && (
          <section
            className="
            absolute inset-0
            z-10
            flex
            w-full
            flex-col
            items-center
            justify-center
            overflow-hidden
            pointer-events-none
          "
            style={{
              paddingTop:
                'calc(clamp(64px, 11vh, 96px) + var(--safe-top))',

              paddingBottom:
                'calc(clamp(76px, 13vh, 112px) + var(--safe-bottom))',

              paddingLeft:
                'calc(16px + var(--safe-left))',

              paddingRight:
                'calc(16px + var(--safe-right))',
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 18,
                scale: 1,
              }}
              animate={{
                opacity: isLoading ? 0 : 1,
                y: isLoading ? 18 : 0,
                scale: isLoading ? 0.985 : 1,
              }}
              transition={{
                duration: 1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`
              flex
              w-full
              min-w-0
              max-w-3xl
              flex-col
              items-center
              justify-center
              text-center
              ${isGrandEntranceChapter ? 'chapter-hero-vignette' : ''}
            `}
              style={{
                willChange: 'transform, opacity',
              }}
            >
              {/* MAIN HERO TITLE */}

              <h1
                className="
                block
                w-full
                max-w-full
                whitespace-nowrap
                overflow-hidden
                font-display
                gold-text-gradient
                text-center
                font-normal
                uppercase
                leading-[1.12]
                px-1
              "
                style={{
                  fontSize: 'clamp(1.25rem, 6.4vw, 4.4rem)',
                  letterSpacing: 'clamp(0.06em, 0.95vw, 0.2em)',
                }}
              >
                {isGrandEntranceChapter
                  ? 'WALK OF LOVE'
                  : anniversaryData.projectName}
              </h1>

              {/* GOLD DIVIDER */}

              <div
                className="
                gold-divider
                my-4 sm:my-5
                w-28 sm:w-52
              "
                aria-hidden="true"
              />

              {/* ROMANTIC TAGLINE */}

              <p
                className={`
                max-w-[90%]
                sm:max-w-xl
                font-serif-editorial
                italic
                leading-relaxed
                ${isGrandEntranceChapter
                    ? 'text-soft-white/90'
                    : 'text-soft-white/85'}
                tracking-[0.04em]
                sm:tracking-[0.06em]
                text-center
              `}
                style={{
                  fontSize: 'var(--text-tagline)',
                  textShadow: isGrandEntranceChapter
                    ? '0 2px 14px rgba(0, 0, 0, 0.85)'
                    : 'none',
                }}
              >
                {isGrandEntranceChapter
                  ? 'Every Step Leads Me Closer To You'
                  : anniversaryData.tagline}
              </p>
            </motion.div>
          </section>
        )}

      {/* ==================================================
          CHAPTER III - ROYAL OPEN HEIRLOOM BOOK
      ================================================== */}

      {isSpecialMessageChapter && (
        <section
          className="
            absolute inset-0
            z-10
            overflow-hidden
            pointer-events-none
          "
        >
          {/* LEFT CANDLELIGHT AMBIANCE */}

          <div
            className="
              hidden lg:block
              absolute
              -left-48
              top-[18%]
              h-128
              w-lg
              rounded-full
              blur-3xl
              pointer-events-none
            "
            style={{
              background:
                'radial-gradient(circle, rgba(201,154,85,0.19) 0%, rgba(139,58,58,0.07) 42%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          {/* RIGHT CANDLELIGHT AMBIANCE */}

          <div
            className="
              hidden lg:block
              absolute
              -right-48
              top-[18%]
              h-128
              w-lg
              rounded-full
              blur-3xl
              pointer-events-none
            "
            style={{
              background:
                'radial-gradient(circle, rgba(201,154,85,0.19) 0%, rgba(139,58,58,0.07) 42%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          {/* MOBILE-FIRST SCROLL CONTAINER */}

          <div
            className="
              relative z-10
              h-full w-full
              overflow-y-auto
              overscroll-contain
              px-3
              pt-20
              pb-28
              sm:px-5
              md:px-7
              md:pt-24
              md:pb-32
              pointer-events-auto
            "
            style={{
              paddingTop:
                'calc(clamp(80px, 12vh, 112px) + var(--safe-top))',

              paddingBottom:
                'calc(clamp(112px, 16vh, 140px) + var(--safe-bottom))',

              paddingLeft:
                'calc(12px + var(--safe-left))',

              paddingRight:
                'calc(12px + var(--safe-right))',

              scrollbarWidth: 'thin',
              scrollbarColor: '#A9854F transparent',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <div
              className="
                mx-auto
                flex
                min-h-full
                w-full
                max-w-7xl
                flex-col
                items-center
                justify-center
                gap-5
                sm:gap-7
              "
            >

              {/* ==========================================
                  BOOK HEADER
              ========================================== */}

              <motion.header
                initial={{
                  opacity: 0,
                  y: -22,
                }}
                animate={{
                  opacity: isLoading ? 0 : 1,
                  y: isLoading ? -22 : 0,
                }}
                transition={{
                  duration: 1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="
                  flex
                  w-full
                  flex-col
                  items-center
                  justify-center
                  text-center
                "
              >
                {/* Header eyebrow */}

                <p
                  className="
                    font-display
                    text-champagne
                    text-[9px]
                    sm:text-[10px]
                    tracking-[0.38em]
                    uppercase
                    mb-2
                  "
                >
                  A LETTER FROM MY HEART
                </p>

                {/* Main heading */}

                <p
                  className="
                    font-display
                    text-[#E8D4AD]
                    text-xs
                    sm:text-sm
                    tracking-[0.32em]
                    uppercase
                    mb-2
                  "
                >
                  A SPECIAL MESSAGE FOR YOU
                </p>

                <h2
                  className="
                    font-display
                    gold-text-gradient
                    text-2xl
                    sm:text-3xl
                    md:text-4xl
                    font-normal
                    uppercase
                    tracking-[0.11em]
                  "
                >
                  TWO YEARS OF US
                </h2>

                <OrnamentalDivider className="my-3" />

                <p
                  className="
                    font-serif-editorial
                    italic
                    text-[#E8D4AD]
                    text-xs
                    sm:text-sm
                    tracking-[0.08em]
                  "
                >
                  Every word comes from my heart.
                </p>
              </motion.header>

              {/* ==========================================
                  ROYAL CRIMSON LEATHER BOOK COVER
              ========================================== */}

              <motion.div
                initial={{
                  opacity: 0,
                  y: 35,
                  scale: 0.975,
                }}
                animate={{
                  opacity: isLoading ? 0 : 1,
                  y: isLoading ? 35 : 0,
                  scale: isLoading ? 0.975 : 1,
                }}
                transition={{
                  duration: 1.1,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="
                  relative
                  w-full
                  rounded-2xl
                  border-2
                  border-[#C89D4C]
                  bg-[#2B1418]
                  p-2
                  sm:p-3
                  shadow-[0_24px_70px_rgba(0,0,0,0.65)]
                "
              >
                {/* Outer cover highlight */}

                <div
                  className="
                    absolute
                    inset-1.25
                    rounded-xl
                    border
                    border-[#DAB66D]/45
                    pointer-events-none
                  "
                />

                {/* Inner leather frame */}

                <div
                  className="
                    relative
                    overflow-hidden
                    rounded-xl
                    border
                    border-[#C89D4C]/50
                    bg-linear-to-br
                    from-[#49232A]
                    via-[#2B1418]
                    to-[#1A0D11]
                    p-1
                    sm:p-2
                  "
                >
                  {/* Fine leather inner border */}

                  <div
                    className="
                      absolute
                      inset-2
                      rounded-lg
                      border
                      border-[#DAB66D]/20
                      pointer-events-none
                    "
                  />

                  {/* BOOK PAGES + RESPONSIVE SPINE */}

                  <div
                    className="
                      relative
                      z-10
                      grid
                      grid-cols-1
                      md:grid-cols-[minmax(0,1fr)_88px_minmax(0,1fr)]
                      items-stretch
                      gap-0
                    "
                  >
                    {/* LEFT PAGE - OUR JOURNEY */}

                    <MessagePage
                      number="01"
                      category="OUR JOURNEY"
                      title="TWO YEARS OF US"
                      isLeft={true}
                      delay={0.3}
                      signature="With all my love"
                      message="Two years ago, our story began, and every moment since has become a beautiful part of my life. We've shared smiles, emotions, memories, and countless little moments that mean everything to me. I don't know what the future holds, but I know one thing — I want you beside me in every chapter of my life. Happy 2nd Anniversary, my love. Here's to forever, Mahi. ❤️"
                    />

                    {/* CENTER CRIMSON BROCADE SPINE + WAX SEAL */}

                    <WaxSeal />

                    {/* RIGHT PAGE - MY PROMISE */}

                    <MessagePage
                      number="02"
                      category="MY PROMISE"
                      title="A PROMISE OF FOREVER"
                      isLeft={false}
                      delay={0.5}
                      signature="Forever yours"
                      message="Two years have passed, but my heart still chooses you just like it did on the very first day. I promise to keep loving you through every smile, every challenge, every change, and every season of life. I may not be perfect, but my love for you is genuine. This is only the beginning of our forever. Happy Anniversary, Mahi. 💍"
                    />
                  </div>
                </div>
              </motion.div>

              {/* ==========================================
                  BOOK FOOTER CAPTIONS
              ========================================== */}

              <motion.footer
                initial={{ opacity: 0, y: 14 }}
                animate={{
                  opacity: isLoading ? 0 : 1,
                  y: isLoading ? 14 : 0,
                }}
                transition={{
                  duration: 0.9,
                  delay: 0.7,
                }}
                className="
                  flex
                  flex-col
                  items-center
                  justify-center
                  text-center
                  gap-2
                  pb-2
                "
              >
                <OrnamentalDivider className="mb-1 opacity-75" />

                <p
                  className="
                    font-display
                    text-champagne
                    text-[9px]
                    sm:text-[10px]
                    tracking-[0.32em]
                    uppercase
                  "
                >
                  B & M · TWO YEARS · INFINITE LOVE
                </p>

                <p
                  className="
                    font-serif-editorial
                    italic
                    text-[#D8C19A]
                    text-xs
                    tracking-[0.2em]
                  "
                >
                  TWO YEARS · ONE LOVE · FOREVER
                </p>
              </motion.footer>

            </div>
          </div>
        </section>
      )}

      {/* TOP NAVIGATION */}

      <NavigationHeader />

      {/* CHAPTER MENU */}

      <ChapterMenu />

      {/* BOTTOM CONTROL PANEL */}

      <ControlPanel />

      {/* LOADING SCREEN */}

      <LoadingScreen
        isVisible={isLoading}
        progress={progress}
      />
    </main>
  );
}

export default Experience;
