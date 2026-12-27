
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

    useEffect(() => {
        const controls = controlsRef?.current;

        if (!controls) {
            console.warn('Camera controls are not ready.');
            return;
        }

        // Always keep manual controls available
        controls.enabled = CAMERA_CONFIG.manual.enabled;

        // Stop cinematic animation during manual control
        if (cameraOwner !== 'cinematic') {
            animationManager.killTimeline('camera-director');
            return;
        }

        const chapter = CHAPTERS[currentChapter] ?? CHAPTERS[0];
        const preset = CAMERA_PRESETS[chapter.id];

        if (!preset) {
            console.warn(`Camera preset not found: ${chapter.id}`);
            return;
        }

        const duration = CAMERA_CONFIG.cinematic.transitionDuration;

        // Create managed camera timeline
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

        // Animate camera position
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

        // Animate camera target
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

        // Animate camera FOV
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

        // Cleanup previous animation
        return () => {
            animationManager.killTimeline('camera-director');

            // Do not disable OrbitControls here
            controls.enabled = CAMERA_CONFIG.manual.enabled;
        };

    }, [
        camera,
        currentChapter,
        cameraOwner,
        controlsRef,
    ]);

    return null;
}
