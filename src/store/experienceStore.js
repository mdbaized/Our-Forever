
import { create } from 'zustand';
import { anniversaryData } from '../data/anniversaryData';
import { CHAPTERS } from '../data/sceneConfig';

const MAX_CHAPTER_INDEX = CHAPTERS.length - 1;

export const useExperienceStore = create((set, get) => ({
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
  automaticProgression: anniversaryData.settings.automaticProgression,
  isMenuOpen: false,

  // Chapter Actions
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

  // Playback Actions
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

  // Loading Action
  setIsLoading: (isLoading) => {
    set({ isLoading });
  },

  // Camera Actions
  setCameraMode: (cameraMode) => {
    set({ cameraMode });
  },

  setCameraOwner: (cameraOwner) => {
    set({ cameraOwner });
  },

  // Music Actions
  setMusicEnabled: (musicEnabled) => {
    set({ musicEnabled });
  },

  toggleMusic: () => {
    set((state) => ({
      musicEnabled: !state.musicEnabled,
    }));
  },

  // Automatic Progression Actions
  setAutomaticProgression: (automaticProgression) => {
    set({ automaticProgression });
  },

  toggleAutomaticProgression: () => {
    set((state) => ({
      automaticProgression: !state.automaticProgression,
    }));
  },

  // Menu Actions
  setIsMenuOpen: (isMenuOpen) => {
    set({ isMenuOpen });
  },

  toggleMenu: () => {
    set((state) => ({
      isMenuOpen: !state.isMenuOpen,
    }));
  },
}));
