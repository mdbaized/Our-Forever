import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SURPRISE_PALETTE } from '../../../data/hiddenSurpriseData';
import { createRadialGlowTexture } from '../glowTexture';

/**
 * Dark royal palace chamber with black marble floor, antique gold
 * fluted columns, decorative arches, warm amber wall glow, and floating dust.
 */
function RoyalColumn({ position, isMobile }) {
  return (
    <group position={position}>
      {/* Plinth base */}
      <mesh position={[0, -1.65, 0]}>
        <boxGeometry args={[0.78, 0.3, 0.78]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.charcoal} roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh position={[0, -1.46, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 0.14, isMobile ? 12 : 20]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>

      {/* Main dark marble shaft */}
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.25, 0.28, 3.85, isMobile ? 12 : 20]} />
        <meshStandardMaterial color="#141317" roughness={0.32} metalness={0.28} />
      </mesh>

      {/* Subtle gold shaft rings */}
      {[-0.4, 0.6, 1.5].map((y, idx) => (
        <mesh key={`ring-${idx}`} position={[0, y, 0]}>
          <cylinderGeometry args={[0.275, 0.275, 0.04, isMobile ? 12 : 20]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
        </mesh>
      ))}

      {/* Capital */}
      <mesh position={[0, 2.48, 0]}>
        <cylinderGeometry args={[0.4, 0.28, 0.2, isMobile ? 12 : 20]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 2.66, 0]}>
        <boxGeometry args={[0.84, 0.18, 0.84]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.charcoal} roughness={0.42} metalness={0.35} />
      </mesh>
    </group>
  );
}

function ChamberSconce({ position, active, glowTex }) {
  const haloRef = useRef(null);

  useFrame(({ clock }) => {
    if (!active || !haloRef.current) return;
    const pulse = 0.94 + Math.sin(clock.elapsedTime * 3.4 + position[0]) * 0.06;
    haloRef.current.scale.setScalar(pulse);
  });

  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.14, 0.36, 0.04]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.06, 0.14]}>
        <sphereGeometry args={[0.072, 12, 12]} />
        <meshBasicMaterial color={SURPRISE_PALETTE.amber} transparent opacity={0.9} />
      </mesh>
      <mesh ref={haloRef} position={[0, 0.06, 0.12]}>
        <planeGeometry args={[1.15, 1.15]} />
        <meshBasicMaterial
          map={glowTex}
          color={SURPRISE_PALETTE.amber}
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export function SecretChamber({ isMobile = false, active = true }) {
  const dustRef = useRef(null);
  const sconceGlowTex = useMemo(() => createRadialGlowTexture(), []);

  useEffect(() => {
    return () => {
      sconceGlowTex.dispose();
    };
  }, [sconceGlowTex]);

  useFrame(({ clock }) => {
    if (!active || !dustRef.current) return;
    dustRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.07) * 0.05;
  });

  return (
    <group name="secret-chamber">
      {/* Polished black marble floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, -0.2]}>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.marble} roughness={0.24} metalness={0.38} />
      </mesh>

      {/* Subtle gold runner inlay leading toward the secret door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.792, -0.45]}>
        <planeGeometry args={[1.65, 6.2]} />
        <meshStandardMaterial color="#181214" roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.84, -1.788, -0.45]}>
        <planeGeometry args={[0.045, 6.2]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.84, -1.788, -0.45]}>
        <planeGeometry args={[0.045, 6.2]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>

      {/* Chamber left & right walls flanking the central doorway */}
      <mesh position={[-4.55, 1.0, -3.55]}>
        <boxGeometry args={[6.1, 6.0, 0.36]} />
        <meshStandardMaterial color="#0e0d10" roughness={0.68} metalness={0.18} />
      </mesh>
      <mesh position={[4.55, 1.0, -3.55]}>
        <boxGeometry args={[6.1, 6.0, 0.36]} />
        <meshStandardMaterial color="#0e0d10" roughness={0.68} metalness={0.18} />
      </mesh>
      {/* Header wall above doorway */}
      <mesh position={[0, 3.05, -3.55]}>
        <boxGeometry args={[3.2, 2.0, 0.36]} />
        <meshStandardMaterial color="#0e0d10" roughness={0.68} metalness={0.18} />
      </mesh>

      {/* Antique gold arch ornament crowning the doorway */}
      <mesh position={[0, 1.4, -3.32]}>
        <torusGeometry args={[1.55, 0.065, 12, 40, Math.PI]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.9} />
      </mesh>
      <mesh position={[0, 1.4, -3.32]}>
        <torusGeometry args={[1.76, 0.032, 10, 40, Math.PI]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.26} metalness={0.9} />
      </mesh>

      {/* Fluted royal columns */}
      <RoyalColumn position={[-2.55, 0, -2.5]} isMobile={isMobile} />
      <RoyalColumn position={[2.55, 0, -2.5]} isMobile={isMobile} />
      {!isMobile && (
        <>
          <RoyalColumn position={[-4.2, 0, -0.35]} isMobile={isMobile} />
          <RoyalColumn position={[4.2, 0, -0.35]} isMobile={isMobile} />
        </>
      )}

      {/* Chamber sconces */}
      <ChamberSconce position={[-2.05, 0.72, -3.32]} active={active} glowTex={sconceGlowTex} />
      <ChamberSconce position={[2.05, 0.72, -3.32]} active={active} glowTex={sconceGlowTex} />

      {/* Side containment walls for cozy depth */}
      <mesh position={[-6.4, 1.0, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#0a0a0d" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[6.4, 1.0, -0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#0a0a0d" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* Floating golden dust motes */}
      <group ref={dustRef}>
        <Sparkles
          count={isMobile ? 24 : 52}
          scale={[6.5, 4.2, 5.2]}
          position={[0, 0.4, -0.8]}
          size={isMobile ? 1.45 : 1.75}
          speed={active ? 0.14 : 0}
          opacity={0.38}
          color={SURPRISE_PALETTE.goldChampagne}
        />
      </group>
    </group>
  );
}
