import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOVE_LETTER_PALETTE } from '../../../data/loveLetterData';
import { createBlotterTexture, createWalnutTextures } from '../textures';

/**
 * Carved dark walnut writing desk with leather blotter, brass candlestick
 * with flickering warm flame, antique fountain pen, ink bottle, and a
 * delicate crimson-burgundy rose beside the envelope.
 */

function BrassCandlestick({ position, active, isMobile }) {
  const flameRef = useRef(null);
  const lightRef = useRef(null);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.elapsedTime;
    const flicker =
      Math.sin(t * 7.1) * 0.06 +
      Math.sin(t * 13.7 + 1.2) * 0.04 +
      Math.cos(t * 4.3) * 0.03;

    if (flameRef.current) {
      flameRef.current.scale.set(1 - flicker * 0.35, 1 + flicker * 1.1, 1 - flicker * 0.35);
      flameRef.current.rotation.z = Math.sin(t * 3.8) * 0.06;
    }
    if (lightRef.current) {
      lightRef.current.intensity = (isMobile ? 2.4 : 3.1) + flicker * 1.4;
    }
  });

  return (
    <group position={position} name="brass-candlestick">
      {/* Weighted turned base */}
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.14, 0.19, 0.05, 24]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.055, 0.11, 0.05, 20]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.26} metalness={0.9} />
      </mesh>
      {/* Stem */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.026, 0.038, 0.3, 16]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <sphereGeometry args={[0.048, 16, 12]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
      </mesh>
      {/* Bobeche drip cup */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.09, 0.04, 0.04, 20]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>
      {/* Ivory taper candle */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.034, 0.04, 0.42, 16]} />
        <meshStandardMaterial color="#f2e6cf" roughness={0.72} metalness={0.02} />
      </mesh>
      {/* Subtle wick */}
      <mesh position={[0, 0.845, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.035, 6]} />
        <meshBasicMaterial color="#1a1210" />
      </mesh>
      {/* Warm layered candle flame */}
      <group ref={flameRef} position={[0, 0.895, 0]}>
        <mesh scale={[0.7, 1.45, 0.7]}>
          <sphereGeometry args={[0.034, 12, 12]} />
          <meshBasicMaterial color={LOVE_LETTER_PALETTE.amber} />
        </mesh>
        <mesh position={[0, -0.015, 0]} scale={[0.5, 1, 0.5]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial color="#fff7df" />
        </mesh>
      </group>
      {/* Soft warm halo */}
      <mesh position={[0, 0.9, 0]}>
        <planeGeometry args={[0.9, 0.9]} />
        <meshBasicMaterial
          color={LOVE_LETTER_PALETTE.amber}
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Real warm candlelight illuminating the envelope & desk */}
      <pointLight
        ref={lightRef}
        position={[0, 0.95, 0.06]}
        color="#ffc880"
        intensity={isMobile ? 2.4 : 3.1}
        distance={6.2}
        decay={1.85}
      />
    </group>
  );
}

function InkBottle({ position }) {
  return (
    <group position={position} name="ink-bottle">
      {/* Faceted glass body */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.095, 0.115, 0.18, 8]} />
        <meshPhysicalMaterial
          color="#1a131a"
          roughness={0.12}
          metalness={0.1}
          transmission={0.35}
          thickness={0.2}
        />
      </mesh>
      {/* Deep dark ink inside */}
      <mesh position={[0, 0.065, 0]}>
        <cylinderGeometry args={[0.08, 0.095, 0.11, 8]} />
        <meshStandardMaterial color="#0c080d" roughness={0.15} metalness={0.4} />
      </mesh>
      {/* Brass neck collar */}
      <mesh position={[0, 0.195, 0]}>
        <cylinderGeometry args={[0.052, 0.062, 0.036, 16]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Cap */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.056, 0.056, 0.055, 16]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
      </mesh>
    </group>
  );
}

function FountainPen({ position, rotation }) {
  return (
    <group position={position} rotation={rotation} name="antique-fountain-pen">
      {/* Small brass pen stand cradle */}
      <group position={[-0.08, -0.015, 0]}>
        <mesh>
          <boxGeometry args={[0.16, 0.016, 0.075]} />
          <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh position={[-0.04, 0.014, 0]}>
          <boxGeometry args={[0.022, 0.022, 0.055]} />
          <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0.04, 0.014, 0]}>
          <boxGeometry args={[0.022, 0.022, 0.055]} />
          <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
        </mesh>
      </group>
      {/* Pen barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.017, 0.021, 0.62, 12]} />
        <meshStandardMaterial color="#18100d" roughness={0.22} metalness={0.35} />
      </mesh>
      {/* Gold cap band */}
      <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.0225, 0.0225, 0.045, 12]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.22} metalness={0.92} />
      </mesh>
      {/* Gold end finial */}
      <mesh position={[-0.32, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.02, 0.04, 12]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.24} metalness={0.9} />
      </mesh>
      {/* Gold grip collar */}
      <mesh position={[0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.026, 12]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.22} metalness={0.92} />
      </mesh>
      {/* Sculpted gold nib */}
      <mesh position={[0.35, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.016, 0.13, 6]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.18} metalness={0.95} />
      </mesh>
    </group>
  );
}

function DelicateRose({ position, rotation }) {
  const petals = useMemo(
    () => [
      { r: 0.02, y: 0.045, rx: 0.25, ry: 0.0, sx: 0.045, sy: 0.045 },
      { r: 0.032, y: 0.04, rx: 0.48, ry: 1.1, sx: 0.052, sy: 0.048 },
      { r: 0.034, y: 0.038, rx: 0.52, ry: 2.3, sx: 0.055, sy: 0.05 },
      { r: 0.036, y: 0.035, rx: 0.55, ry: 3.6, sx: 0.058, sy: 0.05 },
      { r: 0.038, y: 0.032, rx: 0.58, ry: 4.9, sx: 0.058, sy: 0.048 },
      { r: 0.052, y: 0.025, rx: 0.78, ry: 0.6, sx: 0.068, sy: 0.056 },
      { r: 0.054, y: 0.024, rx: 0.82, ry: 2.1, sx: 0.072, sy: 0.056 },
      { r: 0.055, y: 0.022, rx: 0.82, ry: 3.7, sx: 0.072, sy: 0.055 },
      { r: 0.052, y: 0.022, rx: 0.78, ry: 5.2, sx: 0.068, sy: 0.054 },
    ],
    []
  );

  return (
    <group position={position} rotation={rotation} name="burgundy-rose">
      {/* Curved stem */}
      <mesh position={[-0.24, 0.015, 0]} rotation={[0, 0, Math.PI / 2 - 0.03]}>
        <cylinderGeometry args={[0.012, 0.015, 0.56, 8]} />
        <meshStandardMaterial color="#1f3422" roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Leaves */}
      <mesh position={[-0.18, 0.018, 0.065]} rotation={[-Math.PI / 2 + 0.1, 0.45, 0]} scale={[1.35, 0.55, 0.12]}>
        <sphereGeometry args={[0.058, 10, 8]} />
        <meshStandardMaterial color="#233b27" roughness={0.7} metalness={0.06} />
      </mesh>
      <mesh position={[-0.28, 0.016, -0.06]} rotation={[-Math.PI / 2 - 0.1, -0.5, 0]} scale={[1.25, 0.5, 0.12]}>
        <sphereGeometry args={[0.054, 10, 8]} />
        <meshStandardMaterial color="#1c301f" roughness={0.72} metalness={0.06} />
      </mesh>
      {/* Rose head */}
      <group position={[0.06, 0.035, 0]} rotation={[0, 0, -0.52]}>
        <mesh position={[0, 0.025, 0]}>
          <sphereGeometry args={[0.036, 12, 10]} />
          <meshStandardMaterial color={LOVE_LETTER_PALETTE.burgundyDark} roughness={0.62} metalness={0.04} />
        </mesh>
        {petals.map((p, idx) => (
          <mesh
            key={`petal-${idx}`}
            position={[Math.cos(p.ry) * p.r, p.y, Math.sin(p.ry) * p.r]}
            rotation={[p.rx, -p.ry + Math.PI / 2, 0]}
            scale={[p.sx / 0.05, p.sy / 0.05, 0.28]}
          >
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial
              color={idx < 4 ? LOVE_LETTER_PALETTE.burgundy : LOVE_LETTER_PALETTE.burgundyLight}
              roughness={0.68}
              metalness={0.05}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function WritingDesk({ active = true, isMobile = false }) {
  const walnut = useMemo(() => createWalnutTextures(), []);
  const blotterTex = useMemo(() => createBlotterTexture(), []);

  useEffect(() => {
    walnut.map.repeat.set(2, 1);
    walnut.roughnessMap.repeat.set(2, 1);
    return () => {
      walnut.map.dispose();
      walnut.roughnessMap.dispose();
      blotterTex.dispose();
    };
  }, [walnut, blotterTex]);

  return (
    <group position={[0, -0.45, 0]} name="royal-writing-desk">
      {/* Main polished dark walnut tabletop */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.14, 2.35]} />
        <meshStandardMaterial
          map={walnut.map}
          roughnessMap={walnut.roughnessMap}
          roughness={0.42}
          metalness={0.14}
        />
      </mesh>

      {/* Beveled gold edge inlay around tabletop */}
      <mesh position={[0, 0.008, 1.18]}>
        <boxGeometry args={[4.42, 0.022, 0.022]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0.008, -1.18]}>
        <boxGeometry args={[4.42, 0.022, 0.022]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[-2.21, 0.008, 0]}>
        <boxGeometry args={[0.022, 0.022, 2.36]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      <mesh position={[2.21, 0.008, 0]}>
        <boxGeometry args={[0.022, 0.022, 2.36]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>

      {/* Carved apron beneath tabletop */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[3.95, 0.28, 1.95]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutDark} roughness={0.58} metalness={0.08} />
      </mesh>
      {/* Decorative drawer pulls */}
      <mesh position={[-0.95, -0.18, 0.99]}>
        <boxGeometry args={[1.45, 0.16, 0.025]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutMid} roughness={0.52} metalness={0.12} />
      </mesh>
      <mesh position={[0.95, -0.18, 0.99]}>
        <boxGeometry args={[1.45, 0.16, 0.025]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutMid} roughness={0.52} metalness={0.12} />
      </mesh>
      <mesh position={[-0.95, -0.18, 1.015]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.09, 10]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
      </mesh>
      <mesh position={[0.95, -0.18, 1.015]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.09, 10]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.24} metalness={0.9} />
      </mesh>

      {/* Tapered desk legs with brass feet */}
      {[
        [-1.85, -0.78, 0.85],
        [1.85, -0.78, 0.85],
        [-1.85, -0.78, -0.85],
        [1.85, -0.78, -0.85],
      ].map((pos, idx) => (
        <group key={`leg-${idx}`} position={pos}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.048, 0.92, 12]} />
            <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutDark} roughness={0.55} metalness={0.1} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <cylinderGeometry args={[0.052, 0.046, 0.08, 12]} />
            <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Luxury dark leather desk blotter pad */}
      <mesh position={[0, 0.074, 0.08]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.75, 1.55]} />
        <meshStandardMaterial map={blotterTex} roughness={0.62} metalness={0.12} />
      </mesh>

      {/* Brass candlestick illuminating from upper left */}
      <BrassCandlestick position={[-1.42, 0.072, -0.58]} active={active} isMobile={isMobile} />

      {/* Ink bottle on right */}
      <InkBottle position={[1.18, 0.072, -0.42]} />

      {/* Antique golden fountain pen beside the letter */}
      <FountainPen position={[0.96, 0.092, 0.24]} rotation={[0, -0.72, 0]} />

      {/* Delicate crimson-burgundy rose resting gracefully on the left */}
      <DelicateRose position={[-1.08, 0.075, 0.38]} rotation={[0, 0.42, 0]} />
    </group>
  );
}
