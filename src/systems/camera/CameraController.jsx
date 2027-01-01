import { useRef, useCallback, useEffect } from 'react';
import { OrbitControls } from '@react-three/drei';

import { CAMERA_CONFIG } from './cameraConfig';
import { CameraDirector } from './CameraDirector';

import { useExperienceStore } from '../../store/experienceStore';

export function CameraController() {
    const controlsRef = useRef(null);
    const resumeTimerRef = useRef(null);

    const config = CAMERA_CONFIG.manual;
    const hybridConfig = CAMERA_CONFIG.hybrid;

    const hasEnteredStory = useExperienceStore(
        (state) => state.hasEnteredStory
    );

    const setCameraOwner = useExperienceStore(
        (state) => state.setCameraOwner
    );

    // Manual camera interaction starts
    const handleInteractionStart = useCallback(() => {
        if (!hybridConfig.manualOverride) return;

        if (resumeTimerRef.current) {
            window.clearTimeout(resumeTimerRef.current);
            resumeTimerRef.current = null;
        }

        setCameraOwner('manual');
    }, [
        hybridConfig.manualOverride,
        setCameraOwner,
    ]);

    // Resume cinematic camera after interaction
    const handleInteractionEnd = useCallback(() => {
        if (!hybridConfig.resumeAfterInteraction) return;

        if (resumeTimerRef.current) {
            window.clearTimeout(resumeTimerRef.current);
        }

        resumeTimerRef.current = window.setTimeout(() => {
            setCameraOwner('cinematic');
            resumeTimerRef.current = null;
        }, hybridConfig.resumeDelay);

    }, [
        hybridConfig.resumeAfterInteraction,
        hybridConfig.resumeDelay,
        setCameraOwner,
    ]);

    // Cleanup timer
    useEffect(() => {
        return () => {
            if (resumeTimerRef.current) {
                window.clearTimeout(resumeTimerRef.current);
            }
        };
    }, []);

    return (
        <>
            {/* GLOBAL CAMERA CONTROLS */}

            <OrbitControls
                ref={controlsRef}
                makeDefault

                // Lock camera during anniversary welcome
                enabled={
                    config.enabled &&
                    hasEnteredStory
                }

                enableRotate={config.enableRotate}
                enableZoom={config.enableZoom}
                enablePan={config.enablePan}

                minDistance={config.minDistance}
                maxDistance={config.maxDistance}

                minPolarAngle={config.minPolarAngle}
                maxPolarAngle={config.maxPolarAngle}

                rotateSpeed={config.rotateSpeed}
                zoomSpeed={config.zoomSpeed}

                enableDamping
                dampingFactor={0.08}

                onStart={handleInteractionStart}
                onEnd={handleInteractionEnd}
            />

            {/* CINEMATIC CAMERA DIRECTOR */}

            <CameraDirector controlsRef={controlsRef} />
        </>
    );
}

export default CameraController;