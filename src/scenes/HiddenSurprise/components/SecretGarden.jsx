import { useEffect, useMemo } from 'react';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SURPRISE_PALETTE } from '../../../data/hiddenSurpriseData';
import { SurpriseReveal } from './SurpriseReveal';
import { createRadialGlowTexture } from '../glowTexture';

/**
 * Flanking classical golden floral archway wrapped in deep crimson roses
 * and dark emerald foliage, positioned on the left & right sides so both
 * arches frame the surprise card clearly.
 */
function FlankingRoseArch({ position, rotation = [0, 0, 0], isMobile = false }) {
  const vinePositions = isMobile
    ? [
        [-0.95, 0.6, 0.08],
        [-0.95, 1.6, 0.08],
        [0.95, 0.9, 0.08],
        [0.95, 1.9, 0.08],
        [-0.55, 2.75, 0.08],
        [0.55, 2.75, 0.08],
      ]
    : [
        [-0.95, 0.35, 0.08],
        [-0.95, 1.1, 0.08],
        [-0.95, 1.85, 0.08],
        [0.95, 0.35, 0.08],
        [0.95, 1.1, 0.08],
        [0.95, 1.85, 0.08],
        [-0.65, 2.7, 0.08],
        [0, 2.98, 0.08],
        [0.65, 2.7, 0.08],
      ];

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[-0.95, 0.25, 0]}>
        <cylinderGeometry args={[0.055, 0.068, 3.7, 10]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0.95, 0.25, 0]}>
        <cylinderGeometry args={[0.055, 0.068, 3.7, 10]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <torusGeometry args={[0.95, 0.055, 10, 30, Math.PI]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
      </mesh>

      {vinePositions.map((pos, idx) => (
        <group key={`flank-rose-${idx}`} position={pos}>
          <mesh scale={[1.25, 0.85, 0.9]}>
            <sphereGeometry args={[0.16, 8, 6]} />
            <meshStandardMaterial color="#142919" roughness={0.82} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.03, 0.08]}>
            <sphereGeometry args={[0.088, 9, 7]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? SURPRISE_PALETTE.burgundy : SURPRISE_PALETTE.burgundyLight}
              roughness={0.55}
              metalness={0.08}
              emissive="#3b0c16"
              emissiveIntensity={0.42}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BrassGardenLantern({ position, glowTex }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.038, 0.055, 0.92, 8]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.3} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshBasicMaterial color={SURPRISE_PALETTE.amber} transparent opacity={0.95} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <coneGeometry args={[0.16, 0.12, 6]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.9} />
      </mesh>
      {/* Soft radial amber halo */}
      <mesh position={[0, 0.98, 0.08]}>
        <planeGeometry args={[1.65, 1.65]} />
        <meshBasicMaterial
          map={glowTex}
          color={SURPRISE_PALETTE.amber}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function HorizonTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.1, 0.16, 1.7, 7]} />
        <meshStandardMaterial color="#0c0f0e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.25, 0]} scale={[1.1, 1.45, 0.9]}>
        <sphereGeometry args={[0.85, 10, 8]} />
        <meshStandardMaterial color="#0d1714" roughness={0.92} />
      </mesh>
      <mesh position={[0.45, 1.8, 0.12]} scale={[0.9, 1.0, 0.8]}>
        <sphereGeometry args={[0.62, 9, 7]} />
        <meshStandardMaterial color="#0b1310" roughness={0.92} />
      </mesh>
    </group>
  );
}

export function SecretGarden({ stage, isMobile = false, active = true, reducedMotion = false }) {
  const isLit = stage === 'unlocking' || stage === 'surprise';
  const starCount = isMobile ? 42 : 90;
  const glowTex = useMemo(() => createRadialGlowTexture(), []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
    };
  }, [glowTex]);

  return (
    <group name="secret-garden-world">
      {/* Dark reflective garden ground & gold-edged marble pathway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, -9.8]}>
        <planeGeometry args={[28, 18]} />
        <meshStandardMaterial color="#090c11" roughness={0.48} metalness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.785, -8.4]}>
        <planeGeometry args={[2.6, 10.2]} />
        <meshStandardMaterial color="#141319" roughness={0.38} metalness={0.32} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.32, -1.78, -8.4]}>
        <planeGeometry args={[0.05, 10.2]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.32, -1.78, -8.4]}>
        <planeGeometry args={[0.05, 10.2]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>

      {/* Left & right flanking golden rose archways framing the surprise card */}
      <FlankingRoseArch
        position={[-4.1, -0.25, -9.2]}
        rotation={[0, 0.32, 0]}
        isMobile={isMobile}
      />
      <FlankingRoseArch
        position={[4.1, -0.25, -9.2]}
        rotation={[0, -0.32, 0]}
        isMobile={isMobile}
      />

      {/* Warm brass garden lanterns glowing visibly along left & right sides */}
      <BrassGardenLantern position={[-2.95, -1.8, -7.8]} glowTex={glowTex} />
      <BrassGardenLantern position={[2.95, -1.8, -7.8]} glowTex={glowTex} />
      <BrassGardenLantern position={[-4.75, -1.8, -9.6]} glowTex={glowTex} />
      <BrassGardenLantern position={[4.75, -1.8, -9.6]} glowTex={glowTex} />

      {/* Warm side accent lights illuminating flanking arches & crimson roses */}
      <pointLight position={[-3.4, 0.6, -7.8]} color="#ffc77b" intensity={4.8} distance={9} decay={1.6} />
      <pointLight position={[3.4, 0.6, -7.8]} color="#ffc77b" intensity={4.8} distance={9} decay={1.6} />

      {/* Soft dark garden tree silhouettes along the distant horizon */}
      <HorizonTree position={[-6.4, -1.8, -13.6]} scale={1.15} />
      <HorizonTree position={[-3.8, -1.8, -14.2]} scale={0.95} />
      <HorizonTree position={[3.8, -1.8, -14.2]} scale={0.95} />
      <HorizonTree position={[6.4, -1.8, -13.6]} scale={1.15} />

      {/* Starlit midnight sky twinkling golden stars */}
      <Sparkles
        count={starCount}
        scale={[22, 8.5, 10]}
        position={[0, 3.6, -12.5]}
        size={isMobile ? 2.2 : 2.8}
        speed={active && isLit ? 0.16 : 0.04}
        opacity={isLit ? 0.85 : 0.25}
        color={SURPRISE_PALETTE.goldChampagne}
      />

      {/* Floating warm golden dust particles */}
      <Sparkles
        count={isMobile ? 28 : 60}
        scale={[11, 4.5, 8]}
        position={[0, 0.4, -8.8]}
        size={isMobile ? 1.8 : 2.3}
        speed={active && isLit ? 0.24 : 0.05}
        opacity={isLit ? 0.68 : 0.2}
        color={SURPRISE_PALETTE.amber}
      />

      {/* Elevated upper-center intertwined golden double-heart sculpture */}
      <SurpriseReveal
        stage={stage === 'surprise' ? 'finale' : 'garden'}
        active={active}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
