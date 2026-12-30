import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SURPRISE_PALETTE } from '../../../data/hiddenSurpriseData';

/**
 * Pure 3D metallic gold skeleton key levitating above a sleek black-and-gold
 * marble pedestal on the right. Zero flat/rectangular glow planes or visible colliders.
 */
export function GoldenKey({
  stage,
  isKeyFlying = false,
  isUnlockingSequence = false,
  unlockPhase = 'idle',
  isPortrait = false,
  reducedMotion = false,
  onTakeKey,
}) {
  const keyRef = useRef(null);
  const lightRef = useRef(null);

  const pedestalX = isPortrait ? 0.92 : 1.55;
  const posTarget = useRef(new THREE.Vector3(pedestalX, -0.45, -0.35));
  const rotTarget = useRef(new THREE.Euler(0.15, 0.4, 0.18));

  const showPedestal = stage === 'intro' || stage === 'find-key';
  const showKey =
    stage === 'intro' ||
    stage === 'find-key' ||
    (stage === 'unlocking' && (!isUnlockingSequence || unlockPhase !== 'release'));

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    if (keyRef.current && showKey) {
      if (stage === 'intro' || (stage === 'find-key' && !isKeyFlying)) {
        const floatY = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.065;
        posTarget.current.set(pedestalX, -0.45 + floatY, -0.35);
        rotTarget.current.set(0.15, t * 0.85, 0.18);
      } else if (isKeyFlying || (stage === 'unlocking' && !isUnlockingSequence)) {
        posTarget.current.set(0.14, -0.14, 0.4);
        rotTarget.current.set(0.05, Math.PI * 0.18, Math.PI * 0.08);
      } else if (isUnlockingSequence) {
        if (unlockPhase === 'insert') {
          posTarget.current.set(0.08, -0.42, -3.22);
          rotTarget.current.set(0, Math.PI / 2, 0);
        } else {
          posTarget.current.set(0.08, -0.42, -3.26);
          rotTarget.current.set(0, Math.PI / 2, Math.PI / 2);
        }
      }

      const speed = reducedMotion ? 1 : isUnlockingSequence ? dt * 5.2 : dt * 3.8;
      keyRef.current.position.lerp(posTarget.current, speed);
      keyRef.current.rotation.x = THREE.MathUtils.lerp(keyRef.current.rotation.x, rotTarget.current.x, speed);
      keyRef.current.rotation.y = THREE.MathUtils.lerp(keyRef.current.rotation.y, rotTarget.current.y, speed);
      keyRef.current.rotation.z = THREE.MathUtils.lerp(keyRef.current.rotation.z, rotTarget.current.z, speed);
    }

    if (lightRef.current) {
      const targetIntensity = stage === 'find-key' ? 3.2 : 1.8;
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        targetIntensity,
        dt * 3
      );
    }
  });

  return (
    <group name="golden-key-assembly">
      {showPedestal && (
        <group position={[pedestalX, -1.32, -0.35]}>
          <mesh position={[0, -0.42, 0]}>
            <cylinderGeometry args={[0.36, 0.44, 0.12, 24]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.2, 0.25, 0.82, 20]} />
            <meshStandardMaterial color="#151418" roughness={0.3} metalness={0.32} />
          </mesh>
          <mesh position={[0, 0.49, 0]}>
            <cylinderGeometry args={[0.32, 0.26, 0.08, 24]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.26} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.545, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.42]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.burgundy} roughness={0.84} metalness={0.05} />
          </mesh>
        </group>
      )}

      {showKey && (
        <group
          ref={keyRef}
          position={[pedestalX, -0.45, -0.35]}
          scale={0.9}
          onClick={(e) => {
            e.stopPropagation();
            if (stage === 'find-key' && onTakeKey) onTakeKey();
          }}
        >
          {/* Invisible raycast hit collider (strictly visible={false}) */}
          <mesh visible={false}>
            <sphereGeometry args={[0.45, 8, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          <mesh position={[-0.28, 0, 0]}>
            <torusGeometry args={[0.13, 0.026, 12, 28]} />
            <meshStandardMaterial
              color={SURPRISE_PALETTE.goldChampagne}
              roughness={0.18}
              metalness={0.94}
              emissive={SURPRISE_PALETTE.goldDeep}
              emissiveIntensity={0.42}
            />
          </mesh>
          <mesh position={[-0.28, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshStandardMaterial
              color={SURPRISE_PALETTE.burgundyLight}
              roughness={0.18}
              metalness={0.35}
              emissive={SURPRISE_PALETTE.burgundy}
              emissiveIntensity={0.55}
            />
          </mesh>
          <mesh position={[-0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.24} metalness={0.92} />
          </mesh>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 0.48, 12]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.18} metalness={0.94} />
          </mesh>
          <mesh position={[0.29, -0.07, 0]}>
            <boxGeometry args={[0.036, 0.12, 0.028]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.24} metalness={0.92} />
          </mesh>
          <mesh position={[0.35, -0.055, 0]}>
            <boxGeometry args={[0.032, 0.09, 0.028]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.24} metalness={0.92} />
          </mesh>

          <pointLight
            ref={lightRef}
            color="#ffd48a"
            intensity={2.2}
            distance={4.2}
            decay={1.7}
          />
        </group>
      )}
    </group>
  );
}
