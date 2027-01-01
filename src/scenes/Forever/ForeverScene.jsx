
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { useExperienceStore } from '../../store/experienceStore';
import { useForeverStore } from './foreverStore';
import { InfinityPalace } from './components/InfinityPalace';

// ======================================================
// RESPONSIVE CAMERA FRAMING
// ======================================================

function getFramingDistance(aspect, fov) {
    const verticalHalfAngle = THREE.MathUtils.degToRad(
        fov / 2
    );

    // Include the complete outer arch and flanking columns.
    const requiredWidth = 8.1;

    const requiredDistance =
        requiredWidth /
        (
            2 *
            Math.tan(verticalHalfAngle) *
            Math.max(aspect, 0.35)
        );

    return Math.max(14.2, requiredDistance + 0.6);
}

// ======================================================
// CHAPTER VIII — FOREVER
// ======================================================

export function ForeverScene({ active = true }) {
    const {
        camera,
        size,
        controls,
    } = useThree();

    const stage = useForeverStore(
        (state) => state.stage
    );

    const resetChapter = useForeverStore(
        (state) => state.reset
    );

    const cameraOwner = useExperienceStore(
        (state) => state.cameraOwner
    );

    const setCameraOwner = useExperienceStore(
        (state) => state.setCameraOwner
    );

    const hasEnteredRef = useRef(false);

    const desiredPosition = useRef(
        new THREE.Vector3(0, 0.5, 6.2)
    );

    const desiredTarget = useRef(
        new THREE.Vector3(0, 0.15, -8)
    );

    // ==================================================
    // RESPONSIVE VIEWPORT
    // ==================================================

    const aspect =
        size.width / Math.max(size.height, 1);

    const isMobile = size.width < 768;
    const isPortrait = aspect < 0.85;

    const targetFov = isPortrait ? 47 : 42;

    const framingDistance = useMemo(
        () => getFramingDistance(aspect, targetFov),
        [aspect, targetFov]
    );

    // ==================================================
    // REDUCED MOTION
    // ==================================================

    const reducedMotion = useMemo(() => {
        if (typeof window === 'undefined') {
            return false;
        }

        return (
            window.matchMedia?.(
                '(prefers-reduced-motion: reduce)'
            ).matches ?? false
        );
    }, []);

    // ==================================================
    // CHAPTER INITIALIZATION
    // ==================================================

    useEffect(() => {
        if (!active) {
            hasEnteredRef.current = false;
            return;
        }

        if (hasEnteredRef.current) return;

        hasEnteredRef.current = true;

        // Start the final chapter from its first stage.
        resetChapter();

        // Restore cinematic camera ownership.
        setCameraOwner('cinematic');

        const initialDistance = framingDistance + 1.8;

        const initialPosition = new THREE.Vector3(
            0,
            isPortrait ? 0.65 : 0.5,
            -8 + initialDistance
        );

        const initialTarget = new THREE.Vector3(
            0,
            0.15,
            -8
        );

        camera.position.copy(initialPosition);
        camera.fov = targetFov;

        desiredPosition.current.copy(initialPosition);
        desiredTarget.current.copy(initialTarget);

        camera.lookAt(initialTarget);
        camera.updateProjectionMatrix();

        // Keep OrbitControls synchronized.
        if (controls?.target) {
            controls.target.copy(initialTarget);
            controls.update();
        }

    }, [
        active,
        camera,
        controls,
        framingDistance,
        isPortrait,
        targetFov,
        resetChapter,
        setCameraOwner,
    ]);

    // ==================================================
    // STAGE-BASED CAMERA MOVEMENT
    // ==================================================

    useFrame((_, delta) => {
        if (!active) return;

        // User interaction temporarily owns the camera.
        if (cameraOwner !== 'cinematic') return;

        const dt = Math.min(delta, 0.05);

        const targetZ = -8;

        let cameraDistance = framingDistance;
        let cameraY = isPortrait ? 0.55 : 0.4;
        let targetY = 0.15;

        switch (stage) {

            // ------------------------------------------
            // STAGE 1 — FINAL JOURNEY
            // ------------------------------------------

            case 'journey': {
                cameraDistance = framingDistance + 1.8;
                cameraY = isPortrait ? 0.65 : 0.5;
                targetY = 0.15;
                break;
            }

            // ------------------------------------------
            // STAGE 2 — INFINITY PALACE
            // ------------------------------------------

            case 'palace': {
                cameraDistance = framingDistance;
                cameraY = isPortrait ? 0.45 : 0.3;
                targetY = 0.3;
                break;
            }

            // ------------------------------------------
            // STAGE 3 — JOURNEY RECAP
            // ------------------------------------------

            case 'recap': {
                cameraDistance = framingDistance + 0.65;
                cameraY = isPortrait ? 0.75 : 0.5;
                targetY = 0.1;
                break;
            }

            // ------------------------------------------
            // STAGE 4 — PROMISE
            // ------------------------------------------

            case 'promise': {
                cameraDistance = framingDistance + 0.2;
                cameraY = isPortrait ? 0.25 : 0.15;
                targetY = 0.25;
                break;
            }

            // ------------------------------------------
            // STAGE 5 — FINAL EMOTIONAL REVEAL
            // ------------------------------------------

            case 'final': {
                // Slightly wider composition behind final text.
                cameraDistance =
                    framingDistance + (isPortrait ? 1.1 : 0.7);

                cameraY = isPortrait ? 0.3 : 0.18;
                targetY = 0.2;
                break;
            }

            // ------------------------------------------
            // STAGE 6 — ANNIVERSARY FINALE
            // ------------------------------------------

            case 'complete': {
                cameraDistance = framingDistance;
                cameraY = isPortrait ? 0.25 : 0.15;
                targetY = 0.15;
                break;
            }

            default:
                break;
        }

        cameraDistance = Math.max(
            framingDistance,
            cameraDistance
        );

        desiredPosition.current.set(
            0,
            cameraY,
            targetZ + cameraDistance
        );

        desiredTarget.current.set(
            0,
            targetY,
            targetZ
        );

        // ----------------------------------------------
        // CAMERA SMOOTHING
        // ----------------------------------------------

        if (reducedMotion) {
            camera.position.copy(
                desiredPosition.current
            );

            camera.fov = targetFov;

        } else {
            camera.position.x = THREE.MathUtils.damp(
                camera.position.x,
                desiredPosition.current.x,
                2.6,
                dt
            );

            camera.position.y = THREE.MathUtils.damp(
                camera.position.y,
                desiredPosition.current.y,
                2.6,
                dt
            );

            camera.position.z = THREE.MathUtils.damp(
                camera.position.z,
                desiredPosition.current.z,
                2.6,
                dt
            );

            camera.fov = THREE.MathUtils.damp(
                camera.fov,
                targetFov,
                2.2,
                dt
            );
        }

        // ----------------------------------------------
        // SYNCHRONIZE CAMERA TARGET
        // ----------------------------------------------

        if (controls?.target) {
            controls.target.copy(
                desiredTarget.current
            );

            controls.update();
        } else {
            camera.lookAt(
                desiredTarget.current
            );
        }

        // ----------------------------------------------
        // SUBTLE DESKTOP CINEMATIC DRIFT
        // ----------------------------------------------

        if (
            stage === 'palace' &&
            !reducedMotion &&
            !isMobile
        ) {
            camera.position.x +=
                Math.sin(performance.now() * 0.00025) * 0.004;
        }

        camera.updateProjectionMatrix();
    });

    // ==================================================
    // SCENE
    // ==================================================

    return (
        <group name="chapter-viii-forever">
            <InfinityPalace
                active={active}
                stage={stage}
                reducedMotion={reducedMotion}
            />
        </group>
    );
}

export default ForeverScene;
