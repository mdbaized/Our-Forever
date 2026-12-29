import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOVE_LETTER_PALETTE } from '../../../data/loveLetterData';
import { createParchmentTexture } from '../textures';

/**
 * Multi-panel folded parchment letter that rises smoothly from the envelope
 * and unfolds toward the visitor before the HTML reader takes focus.
 */
export function Letter3D({ stage, reducedMotion = false }) {
  const rootRef = useRef(null);
  const topFoldRef = useRef(null);
  const bottomFoldRef = useRef(null);

  const riseRef = useRef(0);
  const unfoldRef = useRef(0);

  const parchmentTex = useMemo(() => createParchmentTexture(), []);

  useEffect(() => {
    return () => {
      parchmentTex.dispose();
    };
  }, [parchmentTex]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const shouldRise = stage === 'unfolding' || stage === 'revealed' || stage === 'viewing';
    const shouldPeek = stage === 'opening';

    const targetRise = shouldRise ? 1 : shouldPeek ? 0.16 : 0;
    const targetUnfold = shouldRise ? 1 : 0;

    if (reducedMotion) {
      riseRef.current = targetRise;
      unfoldRef.current = targetUnfold;
    } else {
      riseRef.current = THREE.MathUtils.lerp(riseRef.current, targetRise, dt * 2.4);
      unfoldRef.current = THREE.MathUtils.lerp(unfoldRef.current, targetUnfold, dt * 2.1);
    }

    const r = riseRef.current;
    const u = unfoldRef.current;

    if (rootRef.current) {
      const floatY = shouldRise && !reducedMotion ? Math.sin(clock.elapsedTime * 1.1) * 0.018 : 0;
      rootRef.current.position.y = 0.012 + r * 0.62 + floatY;
      rootRef.current.position.z = -r * 0.12;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2 + 0.01, -0.34, r);
      rootRef.current.scale.setScalar(0.92 + r * 0.16);
    }

    // Unfold top and bottom thirds smoothly from folded stack to flat sheet
    if (topFoldRef.current) {
      topFoldRef.current.rotation.x = THREE.MathUtils.lerp(Math.PI * 0.96, 0, u);
    }
    if (bottomFoldRef.current) {
      bottomFoldRef.current.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.96, 0, u);
    }
  });

  const panelW = 1.16;
  const panelH = 0.34;

  return (
    <group ref={rootRef} position={[0, 0.012, 0]} name="letter-parchment-3d">
      {/* Center parchment panel */}
      <mesh>
        <boxGeometry args={[panelW, panelH, 0.007]} />
        <meshStandardMaterial
          map={parchmentTex}
          color={LOVE_LETTER_PALETTE.ivory}
          roughness={0.82}
          metalness={0.02}
        />
      </mesh>
      {/* Subtle gold hairline border on center */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[panelW - 0.08, panelH - 0.04]} />
        <meshStandardMaterial
          color={LOVE_LETTER_PALETTE.goldAntique}
          roughness={0.4}
          metalness={0.65}
          wireframe
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Top hinged fold */}
      <group position={[0, panelH / 2, 0]}>
        <group ref={topFoldRef} rotation={[Math.PI * 0.96, 0, 0]}>
          <mesh position={[0, panelH / 2, 0]}>
            <boxGeometry args={[panelW, panelH, 0.006]} />
            <meshStandardMaterial
              map={parchmentTex}
              color={LOVE_LETTER_PALETTE.parchment}
              roughness={0.82}
              metalness={0.02}
            />
          </mesh>
          {/* Decorative gold flourish band near top */}
          <mesh position={[0, panelH * 0.65, 0.004]}>
            <boxGeometry args={[0.38, 0.006, 0.002]} />
            <meshStandardMaterial
              color={LOVE_LETTER_PALETTE.goldAntique}
              roughness={0.32}
              metalness={0.82}
            />
          </mesh>
        </group>
      </group>

      {/* Bottom hinged fold */}
      <group position={[0, -panelH / 2, 0]}>
        <group ref={bottomFoldRef} rotation={[-Math.PI * 0.96, 0, 0]}>
          <mesh position={[0, -panelH / 2, 0]}>
            <boxGeometry args={[panelW, panelH, 0.006]} />
            <meshStandardMaterial
              map={parchmentTex}
              color={LOVE_LETTER_PALETTE.parchment}
              roughness={0.82}
              metalness={0.02}
            />
          </mesh>
          <mesh position={[0, -panelH * 0.62, 0.004]}>
            <boxGeometry args={[0.26, 0.005, 0.002]} />
            <meshStandardMaterial
              color={LOVE_LETTER_PALETTE.goldAntique}
              roughness={0.32}
              metalness={0.82}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
