
import { InvitationScene } from '../../scenes/Invitation/InvitationScene';
import { GrandEntranceScene } from '../../scenes/GrandEntrance/GrandEntranceScene';
import { PlaceholderChapterScene } from '../../scenes/shared/PlaceholderChapterScene';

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
        component: PlaceholderChapterScene,
        type: 'placeholder',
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
