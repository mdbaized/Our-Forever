import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOVE_LETTER_PALETTE } from '../../../data/loveLetterData';
import { createWaxSealMonogramTexture } from '../textures';

/**
 * Glossy deep-burgundy wax seal with embossed metallic gold "B & M" monogram.
 * Smoothly splits and dissolves with a subtle golden shimmer when opened.
 */
export function WaxSeal({ stage, position = [0, 0.025, 0.02], reducedMotion = false }) {
  const groupRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const monogramRef = useRef(null);
  const breakProgressRef = useRef(0);

  const monogramTex = useMemo(() => createWaxSealMonogramTexture(), []);

  useEffect(() => {
    return () => {
      monogramTex.dispose();
    };
  }, [monogramTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const shouldBreak = stage !== 'discover';
    const target = shouldBreak ? 1 : 0;

    if (reducedMotion) {
      breakProgressRef.current = target;
    } else {
      breakProgressRef.current = THREE.MathUtils.lerp(
        breakProgressRef.current,
        target,
        dt * (shouldBreak ? 2.8 : 4.5)
      );
    }

    const p = breakProgressRef.current;

    if (leftRef.current && rightRef.current) {
      const split = p * 0.14;
      const lift = Math.sin(p * Math.PI) * 0.08;
      leftRef.current.position.set(-split, lift, p * 0.02);
      leftRef.current.rotation.set(p * 0.25, 0, p * 0.42);
      leftRef.current.scale.setScalar(Math.max(0.001, 1 - p * 0.65));

      rightRef.current.position.set(split, lift * 0.85, p * 0.03);
      rightRef.current.rotation.set(-p * 0.18, 0, -p * 0.46);
      rightRef.current.scale.setScalar(Math.max(0.001, 1 - p * 0.65));
    }

    if (monogramRef.current) {
      monogramRef.current.opacity = Math.max(0, 1 - p * 1.45);
    }

    if (groupRef.current) {
      groupRef.current.visible = p < 0.96;
    }
  });

  return (
    <group ref={groupRef} position={position} name="wax-seal">
      {/* Left seal half */}
      <group ref={leftRef}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.155, 0.168, 0.034, 24, 1, false, 0, Math.PI]} />
          <meshStandardMaterial
            color={LOVE_LETTER_PALETTE.burgundy}
            roughness={0.28}
            metalness={0.22}
          />
        </mesh>
        <mesh position={[-0.002, 0.018, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <ringGeometry args={[0.12, 0.142, 24, 1, 0, Math.PI]} />
          <meshStandardMaterial
            color={LOVE_LETTER_PALETTE.goldAntique}
            roughness={0.26}
            metalness={0.88}
          />
        </mesh>
      </group>

      {/* Right seal half */}
      <group ref={rightRef}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.155, 0.168, 0.034, 24, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial
            color={LOVE_LETTER_PALETTE.burgundy}
            roughness={0.28}
            metalness={0.22}
          />
        </mesh>
        <mesh position={[0.002, 0.018, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <ringGeometry args={[0.12, 0.142, 24, 1, Math.PI, Math.PI]} />
          <meshStandardMaterial
            color={LOVE_LETTER_PALETTE.goldAntique}
            roughness={0.26}
            metalness={0.88}
          />
        </mesh>
      </group>

      {/* Embossed metallic gold "B & M" monogram face */}
      <mesh position={[0, 0.0195, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.148, 32]} />
        <meshStandardMaterial
          ref={monogramRef}
          map={monogramTex}
          roughness={0.24}
          metalness={0.45}
          transparent
          opacity={1}
        />
      </mesh>
    </group>
  );
}
