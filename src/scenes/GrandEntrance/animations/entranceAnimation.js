
import { animationManager } from '../../../systems/animation/animationManager';

export function createEntranceAnimation({
    onStart,
    onComplete,
} = {}) {
    const state = {
        doorOpen: 0,
        lightIntensity: 0,
        cameraProgress: 0,
    };

    const timeline = animationManager.createTimeline(
        'grand-entrance',
        {
            paused: true,
            onStart,
            onComplete,
        }
    );

    // Golden doors open
    timeline.to(
        state,
        {
            doorOpen: 1,
            duration: 3,
            ease: 'power3.inOut',
        },
        0
    );

    // Golden light gradually appears
    timeline.to(
        state,
        {
            lightIntensity: 1,
            duration: 2.5,
            ease: 'power2.out',
        },
        0.7
    );

    // Camera progression value
    // Actual camera movement remains controlled by CameraDirector.
    timeline.to(
        state,
        {
            cameraProgress: 1,
            duration: 4,
            ease: 'power2.inOut',
        },
        1
    );

    return {
        state,
        timeline,

        play() {
            timeline.play(0);
        },

        reverse() {
            timeline.reverse();
        },

        pause() {
            timeline.pause();
        },

        kill() {
            animationManager.killTimeline('grand-entrance');
        },
    };
}

export default createEntranceAnimation;
