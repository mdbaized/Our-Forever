
import { lazy } from 'react';

import { PlaceholderChapterScene } from '../../scenes/shared/PlaceholderChapterScene';

// ======================================================
// LAZY-LOADED 3D SCENES
// ======================================================

const InvitationScene = lazy(() =>
    import('../../scenes/Invitation/InvitationScene').then((module) => ({
        default: module.InvitationScene,
    }))
);

const GrandEntranceScene = lazy(() =>
    import('../../scenes/GrandEntrance/GrandEntranceScene').then((module) => ({
        default: module.GrandEntranceScene,
    }))
);

const SpecialMessageScene = lazy(() =>
    import('../../scenes/SpecialMessage/SpecialMessageScene').then((module) => ({
        default: module.SpecialMessageScene,
    }))
);

// ======================================================
// SCENE REGISTRY
// ======================================================

export const SCENE_REGISTRY = {
    invitation: {
        component: InvitationScene,
        type: 'environment',
    },

    'grand-entrance': {
        component: GrandEntranceScene,
        type: 'environment',
    },

    'special-message': {
        component: SpecialMessageScene,
        type: 'environment',
    },

    'love-story': {
        component: PlaceholderChapterScene,
        type: 'placeholder',
    },

    memories: {
        component: PlaceholderChapterScene,
        type: 'placeholder',
    },

    'love-letter': {
        component: PlaceholderChapterScene,
        type: 'placeholder',
    },

    'hidden-surprise': {
        component: PlaceholderChapterScene,
        type: 'placeholder',
    },

    forever: {
        component: PlaceholderChapterScene,
        type: 'placeholder',
    },
};
