import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SURPRISE_PALETTE } from '../../../data/hiddenSurpriseData';
import { createRadialGlowTexture } from '../glowTexture';

/**
 * Elevated 3D intertwined metallic gold double-heart sculpture resting on a
 * slender marble-and-gold pedestal (plain giant torus rings removed).
 * Positioned high enough so the twin golden hearts shine prominently above
 * and softly behind the top edge of the surprise card.
 */
export function SurpriseReveal({ stage, active = true, reducedMotion = false }) {
  const clusterRef = useRef(null);
  const primaryMatRef = useRef(null);
  const secondaryMatRef = useRef(null);
  const lightRef = useRef(null);

  const glowTex = useMemo(() => createRadialGlowTexture(), []);

  const heartGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.58);
    shape.bezierCurveTo(0.58, -0.14, 0.82, 0.48, 0.42, 0.78);
    shape.bezierCurveTo(0.18, 0.96, 0.04, 0.76, 0, 0.64);
    shape.bezierCurveTo(-0.04, 0.76, -0.18, 0.96, -0.42, 0.78);
    shape.bezierCurveTo(-0.82, 0.48, -0.58, -0.14, 0, -0.58);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.034,
      bevelSegments: 3,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      heartGeo.dispose();
      glowTex.dispose();
    };
  }, [heartGeo, glowTex]);

  useFrame(({ clock }, delta) => {
    if (!active) return;
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const isFinale = stage === 'finale';

    if (clusterRef.current) {
      const pulse = reducedMotion
        ? 1
        : isFinale
          ? 1 + Math.sin(t * 2.0) * 0.045
          : 1 + Math.sin(t * 1.4) * 0.025;
      clusterRef.current.scale.setScalar(pulse);
      clusterRef.current.rotation.y = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.16;
      clusterRef.current.position.y = reducedMotion ? 0 : Math.sin(t * 0.95) * 0.05;
    }

    const targetEmissive = isFinale ? 0.92 : 0.58;
    if (primaryMatRef.current) {
      primaryMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        primaryMatRef.current.emissiveIntensity,
        targetEmissive,
        dt * 2
      );
    }
    if (secondaryMatRef.current) {
      secondaryMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        secondaryMatRef.current.emissiveIntensity,
        targetEmissive * 0.88,
        dt * 2
      );
    }
    if (lightRef.current) {
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        isFinale ? 8.5 : 5.2,
        dt * 2
      );
    }
  });

  return (
    <group position={[0, 1.95, -10.8]} name="central-intertwined-hearts">
      {/* Tall marble & gold pedestal rising from garden floor (-1.8) up to heart base */}
      <group position={[0, -3.75, 0]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[1.2, 1.4, 0.16, 32]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.charcoal} roughness={0.32} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.18, 1.22, 0.04, 32]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.2, 0.28, 2.8, 24]} />
          <meshStandardMaterial color="#15151b" roughness={0.3} metalness={0.34} />
        </mesh>
        <mesh position={[0, 3.02, 0]}>
          <cylinderGeometry args={[0.42, 0.24, 0.1, 24]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.25} metalness={0.9} />
        </mesh>
      </group>

      {/* Soft circular radial golden aura behind twin hearts */}
      <mesh position={[0, 0.05, -0.35]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial
          map={glowTex}
          color={SURPRISE_PALETTE.amber}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Intertwined metallic gold double-heart sculpture */}
      <group ref={clusterRef}>
        <mesh
          geometry={heartGeo}
          position={[-0.32, 0.06, 0.1]}
          rotation={[0, 0.18, 0.15]}
          scale={1.08}
        >
          <meshStandardMaterial
            ref={primaryMatRef}
            color="#C6A15B"
            roughness={0.22}
            metalness={0.85}
            emissive={SURPRISE_PALETTE.amber}
            emissiveIntensity={0.62}
          />
        </mesh>
        <mesh
          geometry={heartGeo}
          position={[0.32, -0.04, -0.06]}
          rotation={[0, -0.18, -0.16]}
          scale={0.98}
        >
          <meshStandardMaterial
            ref={secondaryMatRef}
            color={SURPRISE_PALETTE.goldChampagne}
            roughness={0.2}
            metalness={0.88}
            emissive={SURPRISE_PALETTE.amber}
            emissiveIntensity={0.54}
          />
        </mesh>
      </group>

      {/* Warm glow pool radiating across upper secret garden */}
      <pointLight
        ref={lightRef}
        position={[0, 0.2, 1.4]}
        color="#ffd089"
        intensity={7.2}
        distance={16}
        decay={1.4}
      />
    </group>
  );
}
