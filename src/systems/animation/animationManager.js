
import { gsap } from 'gsap';

const animationRegistry = new Map();

let isGloballyPaused = false;

export const animationManager = {
    // Create a new timeline
    createTimeline(key, options = {}) {
        if (!key) {
            throw new Error('Animation timeline requires a unique key.');
        }

        this.killTimeline(key);

        const timeline = gsap.timeline({
            paused: isGloballyPaused,
            ...options,
        });

        animationRegistry.set(key, timeline);

        return timeline;
    },

    // Get a timeline
    getTimeline(key) {
        return animationRegistry.get(key) ?? null;
    },

    // Check timeline existence
    hasTimeline(key) {
        return animationRegistry.has(key);
    },

    // Kill a specific timeline
    killTimeline(key) {
        const timeline = animationRegistry.get(key);

        if (timeline) {
            timeline.kill();
            animationRegistry.delete(key);
        }
    },

    // Pause a specific timeline
    pauseTimeline(key) {
        animationRegistry.get(key)?.pause();
    },

    // Resume a specific timeline
    resumeTimeline(key) {
        if (!isGloballyPaused) {
            animationRegistry.get(key)?.resume();
        }
    },

    // Pause all timelines
    pauseAll() {
        isGloballyPaused = true;

        animationRegistry.forEach((timeline) => {
            timeline.pause();
        });
    },

    // Resume all timelines
    resumeAll() {
        isGloballyPaused = false;

        animationRegistry.forEach((timeline) => {
            timeline.resume();
        });
    },

    // Set global playback state
    setPaused(paused) {
        if (paused) {
            this.pauseAll();
        } else {
            this.resumeAll();
        }
    },

    // Kill all timelines
    killAll() {
        animationRegistry.forEach((timeline) => {
            timeline.kill();
        });

        animationRegistry.clear();
    },

    // Active timeline count
    getActiveCount() {
        return animationRegistry.size;
    },

    // Current global pause state
    isPaused() {
        return isGloballyPaused;
    },
};
