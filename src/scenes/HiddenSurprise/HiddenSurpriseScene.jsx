import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { useExperienceStore } from '../../store/experienceStore';
import { useHiddenSurpriseStore } from './hiddenSurpriseStore';
import { SecretChamber } from './components/SecretChamber';
import { GoldenDoor } from './components/GoldenDoor';
import { GoldenKey } from './components/GoldenKey';
import { SecretGarden } from './components/SecretGarden';
import { SURPRISE_PALETTE } from '../../data/hiddenSurpriseData';

/**
 * Chapter VII — HIDDEN SURPRISE
 * Deterministic, bug-free 4-stage sequence driven strictly by delta time in useFrame.
 */
export function HiddenSurpriseScene({ active = true }) {
  const { camera, size } = useThree();
  const stage = useHiddenSurpriseStore((s) => s.stage);
  const isKeyFlying = useHiddenSurpriseStore((s) => s.isKeyFlying);
  const isUnlockingSequence = useHiddenSurpriseStore((s) => s.isUnlockingSequence);
  const unlockPhase = useHiddenSurpriseStore((s) => s.unlockPhase);

  const setStage = useHiddenSurpriseStore((s) => s.setStage);
  const setIsKeyFlying = useHiddenSurpriseStore((s) => s.setIsKeyFlying);
  const setIsUnlockingSequence = useHiddenSurpriseStore((s) => s.setIsUnlockingSequence);
  const setUnlockPhase = useHiddenSurpriseStore((s) => s.setUnlockPhase);
  const resetChapter = useHiddenSurpriseStore((s) => s.reset);

  const cameraOwner = useExperienceStore((s) => s.cameraOwner);

  const keyFlyElapsedRef = useRef(0);
  const unlockElapsedRef = useRef(0);
  const openProgressRef = useRef(0);
  const hasEnteredRef = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(0, 0.52, 5.65));
  const desiredTarget = useRef(new THREE.Vector3(0.1, 0.12, -3.1));

  const isMobile = size.width < 768;
  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.85;

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  const handleTakeKey = useCallback(() => {
    if (stage !== 'find-key' || isKeyFlying) return;
    keyFlyElapsedRef.current = 0;
    setIsKeyFlying(true);
  }, [isKeyFlying, setIsKeyFlying, stage]);

  const handleStartUnlock = useCallback(() => {
    if (stage !== 'unlocking' || isUnlockingSequence) return;
    unlockElapsedRef.current = 0;
    if (reducedMotion) {
      openProgressRef.current = 1;
      setStage('surprise');
      return;
    }
    setIsUnlockingSequence(true);
    setUnlockPhase('insert');
  }, [isUnlockingSequence, reducedMotion, setIsUnlockingSequence, setStage, setUnlockPhase, stage]);

  useEffect(() => {
    if (!active) {
      hasEnteredRef.current = false;
      keyFlyElapsedRef.current = 0;
      unlockElapsedRef.current = 0;
      openProgressRef.current = 0;
      return;
    }

    if (!hasEnteredRef.current) {
      hasEnteredRef.current = true;
      keyFlyElapsedRef.current = 0;
      unlockElapsedRef.current = 0;
      openProgressRef.current = 0;
      resetChapter();
      camera.position.set(0, isPortrait ? 1.1 : 0.88, isPortrait ? 8.1 : 6.5);
      camera.fov = isPortrait ? 48 : 44;
      camera.updateProjectionMatrix();
    }
  }, [active, camera, isPortrait, resetChapter]);

  useEffect(() => {
    if (stage === 'intro') {
      keyFlyElapsedRef.current = 0;
      unlockElapsedRef.current = 0;
      openProgressRef.current = 0;
    }
  }, [stage]);

  // Safety fallback timer so the unlocking sequence can NEVER stall
  useEffect(() => {
    if (!isUnlockingSequence) return;
    const safety = window.setTimeout(() => {
      openProgressRef.current = 1;
      setIsUnlockingSequence(false);
      setUnlockPhase('idle');
      setStage('surprise');
    }, 3400);
    return () => window.clearTimeout(safety);
  }, [isUnlockingSequence, setIsUnlockingSequence, setStage, setUnlockPhase]);

  useFrame((state, delta) => {
    if (!active) return;

    const dt = Math.min(delta, 0.05);

    if (stage === 'find-key' && isKeyFlying) {
      keyFlyElapsedRef.current += dt;
      if (reducedMotion || keyFlyElapsedRef.current >= 0.7) {
        setIsKeyFlying(false);
        setStage('unlocking');
      }
    }

    if (stage === 'unlocking' && isUnlockingSequence) {
      unlockElapsedRef.current += dt;
      const t = unlockElapsedRef.current;

      if (t < 0.35) {
        if (unlockPhase !== 'insert') setUnlockPhase('insert');
      } else if (t < 0.65) {
        if (unlockPhase !== 'turn') setUnlockPhase('turn');
      } else {
        if (unlockPhase !== 'release') setUnlockPhase('release');
      }

      openProgressRef.current = THREE.MathUtils.clamp((t - 0.5) / 1.7, 0, 1);

      if (t >= 2.6) {
        openProgressRef.current = 1;
        setIsUnlockingSequence(false);
        setUnlockPhase('idle');
        setStage('surprise');
      }
    }

    if (cameraOwner !== 'cinematic') return;

    if (stage === 'intro') {
      desiredPos.current.set(0, isPortrait ? 0.72 : 0.52, isPortrait ? 7.35 : 5.65);
      desiredTarget.current.set(isPortrait ? 0.16 : 0.1, 0.12, -3.1);
    } else if (stage === 'find-key') {
      desiredPos.current.set(
        isPortrait ? 0.35 : 0.45,
        isPortrait ? 0.55 : 0.42,
        isPortrait ? 6.4 : 4.95
      );
      desiredTarget.current.set(isPortrait ? 0.45 : 0.58, -0.15, -2.0);
    } else if (stage === 'unlocking') {
      if (!isUnlockingSequence) {
        desiredPos.current.set(0, isPortrait ? 0.52 : 0.35, isPortrait ? 5.4 : 4.2);
        desiredTarget.current.set(0, 0.05, -3.2);
      } else {
        const t = unlockElapsedRef.current;
        const walkProgress = THREE.MathUtils.clamp((t - 1.15) / 1.45, 0, 1);
        const smooth = walkProgress * walkProgress * (3 - 2 * walkProgress);
        const startZ = isPortrait ? 5.4 : 4.2;
        desiredPos.current.set(
          0,
          THREE.MathUtils.lerp(isPortrait ? 0.52 : 0.35, 0.45, smooth),
          THREE.MathUtils.lerp(startZ, -5.6, smooth)
        );
        desiredTarget.current.set(0, 0.25, -10.8);
      }
    } else {
      desiredPos.current.set(0, isPortrait ? 1.15 : 0.85, isPortrait ? -2.9 : -3.5);
      desiredTarget.current.set(0, 0.72, -10.8);
    }

    const lerpRate = reducedMotion ? 1 : isUnlockingSequence ? dt * 3.8 : dt * 2.2;
    camera.position.lerp(desiredPos.current, lerpRate);
    camera.lookAt(desiredTarget.current);

    const targetFov = isPortrait ? 48 : 43;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 2.2);
      camera.updateProjectionMatrix();
    }

    if (stage === 'intro' && !reducedMotion && !isMobile) {
      camera.position.x += Math.sin(state.clock.elapsedTime * 0.28) * 0.0008;
    }
  });

  const showChamber = stage !== 'surprise';

  return (
    <group name="chapter-vii-hidden-surprise">
      <color attach="background" args={[stage === 'surprise' ? '#07080E' : SURPRISE_PALETTE.obsidian]} />
      <fog
        attach="fog"
        args={[
          stage === 'surprise' ? '#07080E' : SURPRISE_PALETTE.obsidian,
          stage === 'surprise' ? 11 : 5.8,
          stage === 'surprise' ? 28 : 16,
        ]}
      />

      <ambientLight intensity={stage === 'surprise' ? 0.42 : 0.28} color="#f5e6d2" />
      <directionalLight position={[2.5, 4.5, 3.2]} intensity={0.95} color="#f4dcb4" />
      <directionalLight position={[-3.2, 2.2, -1.8]} intensity={0.42} color="#90a2c2" />

      {showChamber && (
        <>
          <SecretChamber isMobile={isMobile} active={active} />
          <GoldenDoor
            openProgress={openProgressRef}
            isUnlockingSequence={isUnlockingSequence}
            onDoorClick={stage === 'unlocking' ? handleStartUnlock : undefined}
          />
          <GoldenKey
            stage={stage}
            isKeyFlying={isKeyFlying}
            isUnlockingSequence={isUnlockingSequence}
            unlockPhase={unlockPhase}
            isPortrait={isPortrait}
            reducedMotion={reducedMotion}
            onTakeKey={handleTakeKey}
          />
        </>
      )}

      <SecretGarden
        stage={stage}
        isMobile={isMobile}
        active={active}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

export default HiddenSurpriseScene;
