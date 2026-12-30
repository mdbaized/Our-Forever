import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SURPRISE_PALETTE } from '../../../data/hiddenSurpriseData';
import { createRadialGlowTexture } from '../glowTexture';

/**
 * Antique-gold & deep obsidian royal surprise box resting inside the Secret Garden.
 * When opened, the hinged lid lifts smoothly, warm golden light glows from within,
 * and a folded ivory parchment letter gently rises out.
 */
export function SurpriseBox({ stage, reducedMotion = false, onOpenBox }) {
  const boxGroupRef = useRef(null);
  const lidRef = useRef(null);
  const letterRef = useRef(null);
  const innerLightRef = useRef(null);
  const haloRef = useRef(null);

  const lidProgressRef = useRef(0);
  const letterProgressRef = useRef(0);

  const radialGlowTex = useMemo(() => createRadialGlowTexture(), []);

  useEffect(() => {
    return () => {
      radialGlowTex.dispose();
    };
  }, [radialGlowTex]);

  const isVisible =
    stage === 'opening' ||
    stage === 'entering' ||
    stage === 'garden' ||
    stage === 'box-opening' ||
    stage === 'letter' ||
    stage === 'finale';

  useFrame(({ clock }, delta) => {
    if (!isVisible) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    const shouldOpen =
      stage === 'box-opening' || stage === 'letter' || stage === 'finale';
    const targetLid = shouldOpen ? 1 : 0;
    const targetLetter = shouldOpen ? 1 : 0;

    if (reducedMotion) {
      lidProgressRef.current = targetLid;
      letterProgressRef.current = targetLetter;
    } else {
      lidProgressRef.current = THREE.MathUtils.lerp(
        lidProgressRef.current,
        targetLid,
        dt * (shouldOpen ? 2.4 : 3.2)
      );
      // Slight natural lag so parchment rises after the lid begins opening
      const delayedTarget = lidProgressRef.current > 0.25 ? targetLetter : 0;
      letterProgressRef.current = THREE.MathUtils.lerp(
        letterProgressRef.current,
        delayedTarget,
        dt * 2.1
      );
    }

    const lp = lidProgressRef.current;
    const ep = letterProgressRef.current;

    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(0, -Math.PI * 0.62, lp);
    }

    if (letterRef.current) {
      const floatY =
        shouldOpen && !reducedMotion ? Math.sin(t * 1.4) * 0.025 : 0;
      letterRef.current.position.y = 0.08 + ep * 0.66 + floatY;
      letterRef.current.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, -0.22, ep);
      letterRef.current.scale.setScalar(0.8 + ep * 0.35);
      letterRef.current.visible = ep > 0.02;
    }

    if (innerLightRef.current) {
      const targetIntensity = shouldOpen ? 4.8 : 0.7;
      innerLightRef.current.intensity = THREE.MathUtils.lerp(
        innerLightRef.current.intensity,
        targetIntensity,
        dt * 3
      );
    }

    if (haloRef.current) {
      const pulse = reducedMotion ? 1 : 0.96 + Math.sin(t * 1.8) * 0.05;
      haloRef.current.scale.setScalar(pulse);
      haloRef.current.opacity = shouldOpen ? 0.42 : 0.22;
    }

    if (boxGroupRef.current && stage === 'garden' && !reducedMotion) {
      boxGroupRef.current.position.y = -1.36 + Math.sin(t * 1.2) * 0.012;
    } else if (boxGroupRef.current) {
      boxGroupRef.current.position.y = -1.36;
    }
  });

  if (!isVisible) return null;

  return (
    <group
      ref={boxGroupRef}
      position={[0, -1.36, -7.85]}
      name="golden-surprise-box"
      onClick={(e) => {
        e.stopPropagation();
        if (stage === 'garden' && onOpenBox) onOpenBox();
      }}
    >
      {/* Subtle radial golden glow beneath the box */}
      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.9, 1.6]} />
        <meshBasicMaterial
          ref={haloRef}
          map={radialGlowTex}
          color={SURPRISE_PALETTE.amber}
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Main obsidian & burgundy keepsake box base */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.96, 0.44, 0.72]} />
        <meshStandardMaterial color="#181214" roughness={0.38} metalness={0.28} />
      </mesh>

      {/* Antique gold corner trims & ribbon crossbands */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.985, 0.04, 0.745]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.26} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[0.99, 0.032, 0.75]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.24} metalness={0.92} />
      </mesh>
      <mesh position={[0, -0.21, 0]}>
        <boxGeometry args={[0.99, 0.032, 0.75]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Vertical front gold clasp plate */}
      <mesh position={[0, 0.08, 0.37]}>
        <boxGeometry args={[0.14, 0.16, 0.025]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.94} />
      </mesh>

      {/* Glowing golden light inside box */}
      <pointLight
        ref={innerLightRef}
        position={[0, 0.35, 0.1]}
        color="#ffd48a"
        intensity={0.7}
        distance={5.5}
        decay={1.6}
      />

      {/* Emerging ivory parchment letter */}
      <group ref={letterRef} position={[0, 0.08, 0]} visible={false}>
        <mesh>
          <boxGeometry args={[0.68, 0.52, 0.014]} />
          <meshStandardMaterial
            color={SURPRISE_PALETTE.ivory}
            roughness={0.78}
            metalness={0.04}
            emissive="#4a3820"
            emissiveIntensity={0.2}
          />
        </mesh>
        {/* Subtle gold ribbon/border detail on parchment */}
        <mesh position={[0, 0.16, 0.009]}>
          <boxGeometry args={[0.38, 0.012, 0.004]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0, 0.009]}>
          <boxGeometry args={[0.48, 0.008, 0.004]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.32} metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.06, 0.009]}>
          <boxGeometry args={[0.44, 0.008, 0.004]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.32} metalness={0.8} />
        </mesh>
      </group>

      {/* Hinged antique gold & velvet lid */}
      <group ref={lidRef} position={[0, 0.22, -0.36]}>
        <mesh position={[0, 0.06, 0.36]}>
          <boxGeometry args={[1.0, 0.12, 0.76]} />
          <meshStandardMaterial color="#1f1618" roughness={0.34} metalness={0.32} />
        </mesh>
        {/* Gold lid border */}
        <mesh position={[0, 0.01, 0.36]}>
          <boxGeometry args={[1.02, 0.028, 0.78]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.24} metalness={0.92} />
        </mesh>
        {/* Top ornamental gold crest */}
        <mesh position={[0, 0.135, 0.36]}>
          <boxGeometry args={[0.16, 0.026, 0.76]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.24} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.135, 0.36]}>
          <boxGeometry args={[1.0, 0.026, 0.14]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.24} metalness={0.92} />
        </mesh>
        {/* Burgundy & gold center bow accent */}
        <mesh position={[0, 0.165, 0.36]}>
          <sphereGeometry args={[0.072, 14, 10]} />
          <meshStandardMaterial
            color={SURPRISE_PALETTE.burgundyLight}
            roughness={0.36}
            metalness={0.18}
          />
        </mesh>
      </group>
    </group>
  );
}
