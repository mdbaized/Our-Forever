import { useEffect } from 'react';
import { useExperienceStore } from '../store/experienceStore';

/**
 * Global keyboard shortcuts for navigating the experience shell.
 */
export function useExperienceShortcuts() {
  const isLoading = useExperienceStore((s) => s.isLoading);
  const togglePlayPause = useExperienceStore((s) => s.togglePlayPause);
  const nextChapter = useExperienceStore((s) => s.nextChapter);
  const previousChapter = useExperienceStore((s) => s.previousChapter);
  const toggleMusic = useExperienceStore((s) => s.toggleMusic);
  const isMenuOpen = useExperienceStore((s) => s.isMenuOpen);
  const setIsMenuOpen = useExperienceStore((s) => s.setIsMenuOpen);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (isLoading) return;
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      switch (event.code) {
        case 'Space':
          event.preventDefault();
          togglePlayPause();
          break;
        case 'ArrowRight':
          event.preventDefault();
          nextChapter();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          previousChapter();
          break;
        case 'KeyM':
          toggleMusic();
          break;
        case 'Escape':
          if (isMenuOpen) setIsMenuOpen(false);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLoading, isMenuOpen, nextChapter, previousChapter, setIsMenuOpen, toggleMusic, togglePlayPause]);
}
