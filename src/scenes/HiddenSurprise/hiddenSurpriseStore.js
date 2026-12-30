import { create } from 'zustand';

/**
 * Clean 4-stage state machine for Chapter VII — HIDDEN SURPRISE:
 *   'intro'    -> Locked royal sanctuary & pedestal key
 *   'find-key' -> Spotlight on key; tapping arcs key to door
 *   'unlocking'-> Awaiting UNLOCK THE DOOR, then runs 2.6s deterministic opening sequence
 *   'surprise' -> Starlit Secret Garden & luxury glass/gold surprise card
 */
export const useHiddenSurpriseStore = create((set) => ({
  stage: 'intro',
  isKeyFlying: false,
  isUnlockingSequence: false,
  unlockPhase: 'idle', // 'idle' | 'insert' | 'turn' | 'release'

  setStage: (stage) => set({ stage }),
  setIsKeyFlying: (isKeyFlying) => set({ isKeyFlying }),
  setIsUnlockingSequence: (isUnlockingSequence) => set({ isUnlockingSequence }),
  setUnlockPhase: (unlockPhase) => set({ unlockPhase }),

  reset: () =>
    set({
      stage: 'intro',
      isKeyFlying: false,
      isUnlockingSequence: false,
      unlockPhase: 'idle',
    }),
}));
