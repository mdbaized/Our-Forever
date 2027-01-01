
import { create } from 'zustand';

import { anniversaryData } from '../data/anniversaryData';
import { CHAPTERS } from '../data/sceneConfig';

const MAX_CHAPTER_INDEX = CHAPTERS.length - 1;

export const useExperienceStore = create((set, get) => ({
  // Welcome Gate
  // Welcome Gate
  hasEnteredStory: false,
  isWelcomeReady: false,

  // Chapter State
  currentChapter: 0,

  // Experience State
  isPlaying: false,
  isPaused: true,
  isLoading: true,

  // Camera State
  cameraMode: anniversaryData.settings.cameraMode,
  cameraOwner: 'cinematic',

  // Music State
  musicEnabled: anniversaryData.settings.music,

  // Navigation State
  automaticProgression:
    anniversaryData.settings.automaticProgression,

  isMenuOpen: false,

  // ================================================
  // WELCOME GATE ACTIONS
  // ================================================

  enterStory: () => {
    set({
      hasEnteredStory: true,
      isWelcomeReady: false,
      currentChapter: 0,
      cameraOwner: 'cinematic',
      isMenuOpen: false,
    });
  },

  replayWelcome: () => {
    set({
      hasEnteredStory: false,
      isWelcomeReady: false,
      currentChapter: 0,
      cameraOwner: 'cinematic',
      isMenuOpen: false,
    });
  },

  setWelcomeReady: (isWelcomeReady) => {
    set({ isWelcomeReady });
  },
  // ================================================
  // CHAPTER ACTIONS
  // ================================================

  setCurrentChapter: (chapterIndex) => {
    const clamped = Math.max(
      0,
      Math.min(MAX_CHAPTER_INDEX, chapterIndex)
    );

    set({ currentChapter: clamped });
  },

  nextChapter: () => {
    const { currentChapter } = get();

    if (currentChapter < MAX_CHAPTER_INDEX) {
      set({ currentChapter: currentChapter + 1 });
    }
  },

  previousChapter: () => {
    const { currentChapter } = get();

    if (currentChapter > 0) {
      set({ currentChapter: currentChapter - 1 });
    }
  },

  // ================================================
  // PLAYBACK ACTIONS
  // ================================================

  setIsPlaying: (isPlaying) => {
    set({
      isPlaying,
      isPaused: !isPlaying,
    });
  },

  setIsPaused: (isPaused) => {
    set({
      isPaused,
      isPlaying: !isPaused,
    });
  },

  togglePlayPause: () => {
    const { isPlaying } = get();

    set({
      isPlaying: !isPlaying,
      isPaused: isPlaying,
    });
  },

  // ================================================
  // LOADING ACTION
  // ================================================

  setIsLoading: (isLoading) => {
    set({ isLoading });
  },

  // ================================================
  // CAMERA ACTIONS
  // ================================================

  setCameraMode: (cameraMode) => {
    set({ cameraMode });
  },

  setCameraOwner: (cameraOwner) => {
    set({ cameraOwner });
  },

  // ================================================
  // MUSIC ACTIONS
  // ================================================

  setMusicEnabled: (musicEnabled) => {
    set({ musicEnabled });
  },

  toggleMusic: () => {
    set((state) => ({
      musicEnabled: !state.musicEnabled,
    }));
  },

  // ================================================
  // AUTOMATIC PROGRESSION ACTIONS
  // ================================================

  setAutomaticProgression: (automaticProgression) => {
    set({ automaticProgression });
  },

  toggleAutomaticProgression: () => {
    set((state) => ({
      automaticProgression: !state.automaticProgression,
    }));
  },

  // ================================================
  // MENU ACTIONS
  // ================================================

  setIsMenuOpen: (isMenuOpen) => {
    set({ isMenuOpen });
  },

  toggleMenu: () => {
    set((state) => ({
      isMenuOpen: !state.isMenuOpen,
    }));
  },
}));
