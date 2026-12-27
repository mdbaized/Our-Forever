
import { useEffect, useRef } from 'react';

import { animationManager } from '../systems/animation/animationManager';

/**
 * Custom hook for managing GSAP timelines.
 *
 * @param {string} key - Unique animation identifier.
 * @param {Function} animation - Timeline animation callback.
 * @param {Array} dependencies - Effect dependencies.
 */

export function useGSAPTimeline(
    key,
    animation,
    dependencies = []
) {
    const timelineRef = useRef(null);

    useEffect(() => {
        if (!key || typeof animation !== 'function') {
            return;
        }

        // Create a managed GSAP timeline
        const timeline = animationManager.createTimeline(key);

        timelineRef.current = timeline;

        // Build the animation
        animation(timeline);

        // Cleanup when component unmounts or dependencies change
        return () => {
            animationManager.killTimeline(key);
            timelineRef.current = null;
        };

        // Dependencies are intentionally controlled by the caller.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, ...dependencies]);

    return timelineRef;
}
