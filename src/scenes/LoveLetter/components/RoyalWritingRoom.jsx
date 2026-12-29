import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { LOVE_LETTER_PALETTE } from '../../../data/loveLetterData';

/**
 * Royal Romantic Writing Room backdrop.
 * Features dark walnut wainscoting, arched-style bookshelves lined with
 * antique leather-bound books, gilded wall frames, brass sconces, and
 * subtle warm candlelight ambience.
 */

const BOOK_COLORS = [
  '#3e151d', // deep burgundy
  '#1d2420', // antique hunter green
  '#2d1c13', // dark walnut leather
  '#1c1a27', // midnight navy-slate
  '#4f2026', // aged crimson
  '#382819', // chestnut brown
];

function Bookshelf({ position, rotation = [0, 0, 0], seedOffset = 0, isMobile }) {
  const shelfCount = 4;
  const books = useMemo(() => {
    const items = [];
    const perShelf = isMobile ? 6 : 9;
    for (let s = 0; s < shelfCount; s += 1) {
      let cursorX = -0.78;
      for (let b = 0; b < perShelf; b += 1) {
        const hash = Math.abs(Math.sin((s * 31 + b * 17 + seedOffset) * 1.37));
        const width = 0.085 + hash * 0.065;
        if (cursorX + width > 0.78) break;
        const height = 0.34 + ((hash * 13) % 1) * 0.17;
        const depth = 0.22 + ((hash * 7) % 1) * 0.06;
        const tilt = hash > 0.88 ? 0.14 : 0;
        items.push({
          key: `b-${s}-${b}`,
          x: cursorX + width / 2,
          y: -0.95 + s * 0.62 + height / 2 + 0.04,
          z: 0.04,
          width,
          height,
          depth,
          tilt,
          color: BOOK_COLORS[(s * 5 + b + seedOffset) % BOOK_COLORS.length],
          hasGoldBand: hash > 0.35,
        });
        cursorX += width + 0.014;
      }
    }
    return items;
  }, [isMobile, seedOffset]);

  return (
    <group position={position} rotation={rotation}>
      {/* Shelf back panel */}
      <mesh position={[0, 0, -0.15]}>
        <boxGeometry args={[1.92, 3.3, 0.06]} />
        <meshStandardMaterial color="#120c09" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Side pillars */}
      <mesh position={[-0.96, 0, 0]}>
        <boxGeometry args={[0.14, 3.38, 0.38]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutDark} roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0.96, 0, 0]}>
        <boxGeometry args={[0.14, 3.38, 0.38]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutDark} roughness={0.62} metalness={0.08} />
      </mesh>

      {/* Crown molding top */}
      <mesh position={[0, 1.72, 0.05]}>
        <boxGeometry args={[2.2, 0.14, 0.48]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutMid} roughness={0.55} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.63, 0.25]}>
        <boxGeometry args={[2.12, 0.028, 0.04]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.32} metalness={0.85} />
      </mesh>

      {/* Base plinth */}
      <mesh position={[0, -1.62, 0.04]}>
        <boxGeometry args={[2.12, 0.24, 0.44]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutDark} roughness={0.65} metalness={0.08} />
      </mesh>

      {/* Shelves */}
      {[-1.02, -0.4, 0.22, 0.84, 1.44].map((y, idx) => (
        <group key={`shelf-${idx}`} position={[0, y, 0]}>
          <mesh>
            <boxGeometry args={[1.82, 0.055, 0.34]} />
            <meshStandardMaterial color={LOVE_LETTER_PALETTE.walnutMid} roughness={0.58} metalness={0.06} />
          </mesh>
          <mesh position={[0, 0, 0.175]}>
            <boxGeometry args={[1.82, 0.014, 0.014]} />
            <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.35} metalness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Old leather-bound books */}
      {books.map((book) => (
        <group
          key={book.key}
          position={[book.x, book.y, book.z]}
          rotation={[0, 0, book.tilt]}
        >
          <mesh>
            <boxGeometry args={[book.width, book.height, book.depth]} />
            <meshStandardMaterial color={book.color} roughness={0.78} metalness={0.08} />
          </mesh>
          {book.hasGoldBand && (
            <>
              <mesh position={[0, book.height * 0.24, book.depth * 0.5 + 0.002]}>
                <boxGeometry args={[book.width * 0.84, 0.016, 0.004]} />
                <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.85} />
              </mesh>
              <mesh position={[0, -book.height * 0.22, book.depth * 0.5 + 0.002]}>
                <boxGeometry args={[book.width * 0.84, 0.014, 0.004]} />
                <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.85} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}

function GildedFrame({ position, width = 1.6, height = 2.05 }) {
  const frameThickness = 0.085;
  return (
    <group position={position}>
      {/* Velvet / dark painted artwork recess */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[width - frameThickness * 1.2, height - frameThickness * 1.2]} />
        <meshStandardMaterial color="#181213" roughness={0.72} metalness={0.18} />
      </mesh>
      {/* Subtle warm antique gold interior sheen motif */}
      <mesh position={[0, 0, -0.012]}>
        <ringGeometry args={[width * 0.16, width * 0.175, 40]} />
        <meshStandardMaterial
          color={LOVE_LETTER_PALETTE.goldAntique}
          roughness={0.35}
          metalness={0.8}
          transparent
          opacity={0.38}
        />
      </mesh>
      <mesh position={[0, 0, -0.012]}>
        <circleGeometry args={[width * 0.022, 20]} />
        <meshStandardMaterial
          color={LOVE_LETTER_PALETTE.goldChampagne}
          roughness={0.28}
          metalness={0.88}
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Four ornate gold frame rails */}
      <mesh position={[0, height / 2 - frameThickness / 2, 0.02]}>
        <boxGeometry args={[width, frameThickness, 0.075]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>
      <mesh position={[0, -height / 2 + frameThickness / 2, 0.02]}>
        <boxGeometry args={[width, frameThickness, 0.075]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>
      <mesh position={[-width / 2 + frameThickness / 2, 0, 0.02]}>
        <boxGeometry args={[frameThickness, height - frameThickness * 2, 0.075]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>
      <mesh position={[width / 2 - frameThickness / 2, 0, 0.02]}>
        <boxGeometry args={[frameThickness, height - frameThickness * 2, 0.075]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>
    </group>
  );
}

function WallSconce({ position, active }) {
  const glowRef = useRef(null);

  useFrame(({ clock }) => {
    if (!active || !glowRef.current) return;
    const t = clock.elapsedTime;
    const flicker = 0.94 + Math.sin(t * 5.2 + position[0]) * 0.04 + Math.sin(t * 11.4) * 0.02;
    glowRef.current.scale.setScalar(flicker);
  });

  return (
    <group position={position}>
      {/* Brass backplate */}
      <mesh>
        <boxGeometry args={[0.14, 0.36, 0.035]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Arm */}
      <mesh position={[0, -0.05, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.28, 8]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.28} metalness={0.88} />
      </mesh>
      {/* Cup */}
      <mesh position={[0, 0.02, 0.26]}>
        <cylinderGeometry args={[0.065, 0.04, 0.05, 14]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldChampagne} roughness={0.3} metalness={0.85} />
      </mesh>
      {/* Soft glass amber bulb */}
      <mesh ref={glowRef} position={[0, 0.12, 0.26]}>
        <sphereGeometry args={[0.068, 12, 12]} />
        <meshBasicMaterial color={LOVE_LETTER_PALETTE.amber} transparent opacity={0.9} />
      </mesh>
      {/* Soft radial halo sprite */}
      <mesh position={[0, 0.12, 0.22]}>
        <planeGeometry args={[0.95, 0.95]} />
        <meshBasicMaterial
          color={LOVE_LETTER_PALETTE.amber}
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export function RoyalWritingRoom({ isMobile = false, active = true }) {
  const dustRef = useRef(null);

  useFrame(({ clock }) => {
    if (!active || !dustRef.current) return;
    dustRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.06) * 0.06;
  });

  // Dispose geometries/materials automatically via R3F; clean manual textures if any.
  useEffect(() => {
    return () => {};
  }, []);

  return (
    <group name="royal-writing-room">
      {/* Dark atmospheric depth */}
      <color attach="background" args={[LOVE_LETTER_PALETTE.obsidian]} />
      <fog attach="fog" args={[LOVE_LETTER_PALETTE.obsidian, 5.8, 15.5]} />

      {/* Floor (polished dark marble/walnut) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#0e0c0d" roughness={0.32} metalness={0.28} />
      </mesh>

      {/* Back paneled wall */}
      <mesh position={[0, 1.35, -3.55]}>
        <planeGeometry args={[16, 7.6]} />
        <meshStandardMaterial color="#120e0c" roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Decorative antique gold horizontal chair-rail molding */}
      <mesh position={[0, -0.35, -3.48]}>
        <boxGeometry args={[14, 0.045, 0.06]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.34} metalness={0.82} />
      </mesh>
      <mesh position={[0, 2.55, -3.48]}>
        <boxGeometry args={[14, 0.045, 0.06]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.34} metalness={0.82} />
      </mesh>

      {/* Center arched alcove gold trim */}
      <mesh position={[0, 0.95, -3.49]}>
        <boxGeometry args={[3.35, 3.1, 0.05]} />
        <meshStandardMaterial color="#181210" roughness={0.74} metalness={0.08} />
      </mesh>
      <GildedFrame position={[0, 1.15, -3.45]} width={1.85} height={2.15} />

      {/* Left & Right Royal Bookshelves */}
      <Bookshelf position={[-3.05, 0.05, -3.15]} seedOffset={3} isMobile={isMobile} />
      <Bookshelf position={[3.05, 0.05, -3.15]} seedOffset={11} isMobile={isMobile} />

      {/* Side wing walls for depth */}
      <mesh position={[-6.2, 1.2, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 7]} />
        <meshStandardMaterial color="#0d0a09" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[6.2, 1.2, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 7]} />
        <meshStandardMaterial color="#0d0a09" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Warm brass wall sconces */}
      <WallSconce position={[-1.45, 1.38, -3.46]} active={active} />
      <WallSconce position={[1.45, 1.38, -3.46]} active={active} />

      {/* Subtle golden atmospheric dust motes */}
      <group ref={dustRef}>
        <Sparkles
          count={isMobile ? 22 : 48}
          scale={[6.4, 3.6, 4.2]}
          position={[0, 0.7, -0.4]}
          size={isMobile ? 1.4 : 1.75}
          speed={active ? 0.14 : 0}
          opacity={0.36}
          color={LOVE_LETTER_PALETTE.goldChampagne}
        />
      </group>
    </group>
  );
}
