
import { lazy } from 'react';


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

const LoveStoryScene = lazy(() =>
    import('../../scenes/LoveStory/LoveStoryScene').then((module) => ({
        default: module.LoveStoryScene,
    }))
);

const MemoriesScene = lazy(() =>
    import('../../scenes/Memories/MemoriesScene').then((module) => ({
        default: module.MemoriesScene,
    }))
);

const LoveLetterScene = lazy(() =>
    import('../../scenes/LoveLetter/LoveLetterScene').then((module) => ({
        default: module.LoveLetterScene,
    }))
);

const HiddenSurpriseScene = lazy(() =>
    import('../../scenes/HiddenSurprise/HiddenSurpriseScene').then((module) => ({
        default: module.HiddenSurpriseScene,
    }))
);

// CHAPTER VIII — FOREVER
const ForeverScene = lazy(() =>
    import('../../scenes/Forever/ForeverScene').then((module) => ({
        default: module.ForeverScene,
    }))
);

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
        component: LoveStoryScene,
        type: 'environment',
    },

    memories: {
        component: MemoriesScene,
        type: 'environment',
    },

    'love-letter': {
        component: LoveLetterScene,
        type: 'environment',
    },

    'hidden-surprise': {
        component: HiddenSurpriseScene,
        type: 'environment',
    },

    forever: {
        component: ForeverScene,
        type: 'environment',
    },
};
