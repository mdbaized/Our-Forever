import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

import { useExperienceStore } from '../../store/experienceStore';
import { CHAPTERS } from '../../data/sceneConfig';

import { CAMERA_PRESETS } from './cameraPresets';
import { CAMERA_CONFIG } from './cameraConfig';

import { animationManager } from '../animation/animationManager';

export function CameraDirector({ controlsRef }) {
    const { camera } = useThree();

    const currentChapter = useExperienceStore(
        (state) => state.currentChapter
    );

    const cameraOwner = useExperienceStore(
        (state) => state.cameraOwner
    );

    const hasEnteredStory = useExperienceStore(
        (state) => state.hasEnteredStory
    );

    const chapter = CHAPTERS[currentChapter] ?? CHAPTERS[0];

    const isForeverChapter = chapter.id === 'forever';

    useEffect(() => {
        // Stop previous camera animation
        animationManager.killTimeline('camera-director');

        const controls = controlsRef?.current;

        if (!controls) {
            console.warn('Camera controls are not ready.');
            return;
        }

        // Welcome scene owns the camera before story entry.
        // Do not animate Chapter I camera during welcome.
        if (!hasEnteredStory) {
            return;
        }

        // Chapter VIII manages its own camera.
        if (isForeverChapter) {
            return;
        }

        // Respect manual camera ownership.
        if (cameraOwner !== 'cinematic') {
            return;
        }

        const preset = CAMERA_PRESETS[chapter.id];

        if (!preset) {
            console.warn(
                `Camera preset not found: ${chapter.id}`
            );
            return;
        }

        const duration =
            CAMERA_CONFIG.cinematic.transitionDuration;

        const timeline = animationManager.createTimeline(
            'camera-director',
            {
                defaults: {
                    duration,
                    ease: 'power3.inOut',
                },

                onComplete: () => {
                    controls.update();
                },
            }
        );

        // Camera position
        timeline.to(
            camera.position,
            {
                x: preset.position[0],
                y: preset.position[1],
                z: preset.position[2],

                onUpdate: () => {
                    controls.update();
                },
            },
            0
        );

        // Camera target
        timeline.to(
            controls.target,
            {
                x: preset.target[0],
                y: preset.target[1],
                z: preset.target[2],

                onUpdate: () => {
                    controls.update();
                },
            },
            0
        );

        // Camera field of view
        timeline.to(
            camera,
            {
                fov: preset.fov,

                onUpdate: () => {
                    camera.updateProjectionMatrix();
                },
            },
            0
        );

        return () => {
            animationManager.killTimeline('camera-director');
        };

    }, [
        camera,
        currentChapter,
        chapter.id,
        cameraOwner,
        isForeverChapter,
        controlsRef,
        hasEnteredStory,
    ]);

    return null;
}

export default CameraDirector;