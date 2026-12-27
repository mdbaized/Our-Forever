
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

  const isInvitationChapter = currentChapter === 0;
  const isGrandEntranceChapter = currentChapter === 1;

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

      {/*
        CENTER HERO OVERLAY

        Completely removed from the DOM in Invitation Chapter.
        This keeps the closed 3D envelope unobstructed.
      */}

      {!isInvitationChapter && (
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

      {/* TOP NAVIGATION - UNCHANGED */}

      <NavigationHeader />

      {/* CHAPTER MENU - UNCHANGED */}

      <ChapterMenu />

      {/* BOTTOM CONTROL PANEL - UNCHANGED */}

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
