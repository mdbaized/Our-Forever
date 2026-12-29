import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { useExperienceStore } from '../../store/experienceStore';
import { useLoveLetterStore } from './loveLetterStore';
import { RoyalWritingRoom } from './components/RoyalWritingRoom';
import { WritingDesk } from './components/WritingDesk';
import { Envelope3D } from './components/Envelope3D';

/**
 * Chapter VI — LOVE LETTER
 * Full 3D Royal Romantic Writing Room with interactive envelope,
 * burgundy wax seal, and unfolding parchment letter.
 */
export function LoveLetterScene({ active = true }) {
  const { camera, size } = useThree();
  const stage = useLoveLetterStore((s) => s.stage);
  const setStage = useLoveLetterStore((s) => s.setStage);
  const cameraOwner = useExperienceStore((s) => s.cameraOwner);

  const timersRef = useRef([]);
  const hasEnteredRef = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(0, 1.45, 4.0));
  const desiredTarget = useRef(new THREE.Vector3(0, -0.18, 0));

  const isMobile = size.width < 768;
  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.85;

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Multi-stage envelope opening sequence when triggered from 3D click
  const triggerOpenSequence = useCallback(() => {
    if (stage !== 'discover') return;
    clearTimers();

    if (reducedMotion) {
      setStage('revealed');
      return;
    }

    setStage('opening');

    const t1 = window.setTimeout(() => {
      setStage('unfolding');
    }, 1150);

    const t2 = window.setTimeout(() => {
      setStage('revealed');
    }, 2550);

    timersRef.current.push(t1, t2);
  }, [clearTimers, reducedMotion, setStage, stage]);

  // Clean up timers on deactivate or unmount
  useEffect(() => {
    if (!active) {
      clearTimers();
      hasEnteredRef.current = false;
      return;
    }

    // Subtle cinematic entry start when arriving in Chapter VI
    if (!hasEnteredRef.current && !reducedMotion) {
      hasEnteredRef.current = true;
      camera.position.set(
        isPortrait ? 0 : 0.45,
        isPortrait ? 2.45 : 2.1,
        isPortrait ? 6.1 : 5.15
      );
      camera.fov = isPortrait ? 44 : 38;
      camera.updateProjectionMatrix();
    }

    return () => clearTimers();
  }, [active, camera, clearTimers, isPortrait, reducedMotion]);

  // Compute responsive camera target for each stage & orientation
  useFrame((state, delta) => {
    if (!active) return;
    if (cameraOwner !== 'cinematic') return;

    const dt = Math.min(delta, 0.05);

    if (isPortrait) {
      // Dedicated mobile portrait framing — centered envelope, zero clipping
      if (stage === 'discover') {
        desiredPos.current.set(0, 1.98, 4.95);
        desiredTarget.current.set(0, -0.22, 0.04);
      } else if (stage === 'opening') {
        desiredPos.current.set(0, 1.55, 3.85);
        desiredTarget.current.set(0, -0.28, 0.06);
      } else {
        desiredPos.current.set(0, 1.38, 4.25);
        desiredTarget.current.set(0, 0.08, 0.0);
      }
    } else {
      // Balanced desktop & tablet framing
      if (stage === 'discover') {
        desiredPos.current.set(0, 1.38, 3.75);
        desiredTarget.current.set(0, -0.18, 0.0);
      } else if (stage === 'opening') {
        desiredPos.current.set(0.08, 1.12, 2.75);
        desiredTarget.current.set(0, -0.24, 0.06);
      } else if (stage === 'unfolding') {
        desiredPos.current.set(0, 1.02, 2.95);
        desiredTarget.current.set(0, 0.06, 0.0);
      } else {
        desiredPos.current.set(0, 1.18, 3.45);
        desiredTarget.current.set(0, 0.08, 0.0);
      }
    }

    const lerpFactor = reducedMotion ? 1 : dt * 2.1;
    camera.position.lerp(desiredPos.current, lerpFactor);
    camera.lookAt(desiredTarget.current);

    const targetFov = isPortrait ? 43 : 36;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 2.5);
      camera.updateProjectionMatrix();
    }

    // Gentle living breathing sway only while idling in discovery
    if (stage === 'discover' && !reducedMotion && !isMobile) {
      camera.position.x += Math.sin(state.clock.elapsedTime * 0.25) * 0.0007;
    }
  });

  return (
    <group name="chapter-vi-love-letter">
      {/* Sophisticated cinematic warm lighting */}
      <ambientLight intensity={0.28} color="#f5e6cf" />
      <directionalLight
        position={[2.2, 4.4, 3.4]}
        intensity={0.95}
        color="#f6e0b8"
      />
      {/* Subtle cool obsidian rim light for material separation */}
      <directionalLight
        position={[-3.2, 2.6, -2.5]}
        intensity={0.42}
        color="#8ea0bf"
      />
      {/* Gentle top accent over desk blotter */}
      <spotLight
        position={[0, 3.6, 1.6]}
        angle={0.48}
        penumbra={0.85}
        intensity={isMobile ? 4.2 : 5.5}
        distance={9}
        decay={1.6}
        color="#ffe2b0"
      />

      {/* Royal Romantic Writing Room architecture */}
      <RoyalWritingRoom isMobile={isMobile} active={active} />

      {/* Carved dark walnut writing desk & props */}
      <WritingDesk active={active} isMobile={isMobile} />

      {/* Hero interactive envelope, wax seal, and unfolding letter */}
      <Envelope3D
        stage={stage}
        onOpen={triggerOpenSequence}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

export default LoveLetterScene;
