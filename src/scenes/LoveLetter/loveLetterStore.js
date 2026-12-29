import { create } from 'zustand';

/**
 * Lightweight local state for Chapter VI's multi-stage letter interaction.
 * Stages:
 *  - 'discover'  : Royal writing room & sealed envelope awaiting visitor
 *  - 'opening'   : Camera focuses, wax seal breaks, envelope flap opens
 *  - 'unfolding' : Parchment rises from envelope & unfolds smoothly
 *  - 'revealed'  : Full readable HTML love letter displayed over room
 *  - 'viewing'   : Letter unfolded in 3D room with reader minimized
 */
export const useLoveLetterStore = create((set) => ({
  stage: 'discover',
  hasBeenOpened: false,

  setStage: (stage) =>
    set((state) => ({
      stage,
      hasBeenOpened: state.hasBeenOpened || stage !== 'discover',
    })),

  reset: () =>
    set({
      stage: 'discover',
      hasBeenOpened: false,
    }),
}));
