import { create } from 'zustand';

/**
 * Chapter VIII — FOREVER
 *
 * Final chapter state machine:
 *
 * journey  -> Final golden journey
 * palace   -> Infinity palace
 * recap    -> Eight chapter recap
 * promise  -> Promise for forever
 * final    -> Final emotional reveal
 * complete -> Anniversary finale completed
 */

const INITIAL_STATE = {
    stage: 'journey',
    isFinaleActivated: false,
};

export const useForeverStore = create((set) => ({
    ...INITIAL_STATE,

    setStage: (stage) => set({ stage }),

    setFinaleActivated: (isFinaleActivated) =>
        set({ isFinaleActivated }),

    reset: () =>
        set({
            ...INITIAL_STATE,
        }),
}));

export default useForeverStore;