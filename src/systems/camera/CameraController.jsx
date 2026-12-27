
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

    const setCameraOwner = useExperienceStore(
        (state) => state.setCameraOwner
    );

    const handleInteractionStart = useCallback(() => {
        if (!hybridConfig.manualOverride) return;

        // Cancel any pending automatic resume
        if (resumeTimerRef.current) {
            window.clearTimeout(resumeTimerRef.current);
            resumeTimerRef.current = null;
        }

        // Give camera control to the user
        setCameraOwner('manual');
    }, [hybridConfig.manualOverride, setCameraOwner]);

    const handleInteractionEnd = useCallback(() => {
        if (!hybridConfig.resumeAfterInteraction) return;

        // Clear previous resume timer
        if (resumeTimerRef.current) {
            window.clearTimeout(resumeTimerRef.current);
        }

        // Return camera control after the configured delay
        resumeTimerRef.current = window.setTimeout(() => {
            setCameraOwner('cinematic');
            resumeTimerRef.current = null;
        }, hybridConfig.resumeDelay);
    }, [
        hybridConfig.resumeAfterInteraction,
        hybridConfig.resumeDelay,
        setCameraOwner,
    ]);

    useEffect(() => {
        return () => {
            if (resumeTimerRef.current) {
                window.clearTimeout(resumeTimerRef.current);
            }
        };
    }, []);

    return (
        <>
            <CameraDirector controlsRef={controlsRef} />

            <OrbitControls
                ref={controlsRef}
                makeDefault
                enabled={config.enabled}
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
        </>
    );
}
