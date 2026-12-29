import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LOVE_LETTER_PALETTE } from '../../../data/loveLetterData';
import { WaxSeal } from './WaxSeal';
import { Letter3D } from './Letter3D';

/**
 * Interactive ivory envelope with antique gold foil lining, hinged flap,
 * deep burgundy wax seal, and nested multi-fold parchment letter.
 */
export function Envelope3D({ stage, onOpen, reducedMotion = false }) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef(null);
  const flapRef = useRef(null);
  const rimRef = useRef(null);

  const flapOpenRef = useRef(0);
  const hoverLiftRef = useRef(0);

  const width = 1.46;
  const height = 0.96;

  // Triangular top flap geometry hinged along y = 0
  const flapGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(0, -height * 0.56);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    return geo;
  }, [width, height]);

  // Subtle gold inner foil liner triangle
  const foilGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2 + 0.05, -0.015);
    shape.lineTo(width / 2 - 0.05, -0.015);
    shape.lineTo(0, -height * 0.5);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [width, height]);

  useEffect(() => {
    return () => {
      flapGeometry.dispose();
      foilGeometry.dispose();
    };
  }, [flapGeometry, foilGeometry]);

  useEffect(() => {
    if (stage !== 'discover') {
      setHovered(false);
      document.body.style.cursor = 'auto';
      return;
    }
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, stage]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const shouldOpenFlap = stage !== 'discover';

    if (reducedMotion) {
      flapOpenRef.current = shouldOpenFlap ? 1 : 0;
      hoverLiftRef.current = 0;
    } else {
      flapOpenRef.current = THREE.MathUtils.lerp(
        flapOpenRef.current,
        shouldOpenFlap ? 1 : 0,
        dt * (shouldOpenFlap ? 2.5 : 3.2)
      );
      const targetLift = stage === 'discover' && hovered ? 1 : 0;
      hoverLiftRef.current = THREE.MathUtils.lerp(hoverLiftRef.current, targetLift, dt * 6);
    }

    if (flapRef.current) {
      // Hinge flap backward smoothly from closed (flat on envelope) to open (168 deg)
      flapRef.current.rotation.x = THREE.MathUtils.lerp(
        0,
        -Math.PI * 0.94,
        flapOpenRef.current
      );
    }

    if (groupRef.current) {
      const idleBreath =
        stage === 'discover' && !reducedMotion
          ? Math.sin(clock.elapsedTime * 1.15) * 0.008
          : 0;
      groupRef.current.position.y = -0.35 + hoverLiftRef.current * 0.04 + idleBreath;
    }

    if (rimRef.current) {
      const targetOpacity =
        stage === 'opening' ? 0.55 : hovered && stage === 'discover' ? 0.42 : 0.16;
      rimRef.current.opacity = THREE.MathUtils.lerp(rimRef.current.opacity, targetOpacity, dt * 5);
    }
  });

  const handleClick = (event) => {
    event.stopPropagation();
    if (stage === 'discover' && onOpen) {
      onOpen();
    }
  };

  return (
    <group
      ref={groupRef}
      position={[0, -0.35, 0.06]}
      rotation={[0, 0.02, 0]}
      name="hero-envelope-3d"
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (stage === 'discover') setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Subtle golden glow pool on desk underneath envelope */}
      <mesh position={[0, -0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 0.34, height + 0.28]} />
        <meshBasicMaterial
          ref={rimRef}
          color={LOVE_LETTER_PALETTE.goldChampagne}
          transparent
          opacity={0.16}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Envelope base pocket */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[width, 0.026, height]} />
        <meshStandardMaterial
          color={LOVE_LETTER_PALETTE.ivory}
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>

      {/* Gold interior liner base */}
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.06, height - 0.06]} />
        <meshStandardMaterial
          color={LOVE_LETTER_PALETTE.goldAntique}
          roughness={0.35}
          metalness={0.82}
        />
      </mesh>

      {/* Delicate champagne gold border trim */}
      <mesh position={[0, 0.015, height / 2 - 0.012]}>
        <boxGeometry args={[width - 0.02, 0.004, 0.012]} />
        <meshStandardMaterial color={LOVE_LETTER_PALETTE.goldAntique} roughness={0.3} metalness={0.86} />
      </mesh>

      {/* Nested folded 3D parchment letter */}
      <Letter3D stage={stage} reducedMotion={reducedMotion} />

      {/* Hinged top triangular flap */}
      <group
        ref={flapRef}
        position={[0, 0.024, -height / 2]}
      >
        <mesh geometry={flapGeometry} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color="#f0e2c8"
            roughness={0.74}
            metalness={0.05}
          />
        </mesh>
        {/* Gold foil lining on underside of flap */}
        <mesh geometry={foilGeometry} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
          <meshStandardMaterial
            color={LOVE_LETTER_PALETTE.goldChampagne}
            roughness={0.28}
            metalness={0.86}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Burgundy & antique gold wax seal centered over the flap tip */}
      <WaxSeal
        stage={stage}
        position={[0, 0.036, 0.05]}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
