import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SURPRISE_PALETTE } from '../../../data/hiddenSurpriseData';
import { createRadialGlowTexture } from '../glowTexture';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Solid brushed metallic antique-gold double door with true outer-edge hinges.
 * Controlled directly by `openProgress` (0 = closed, 1 = 82° open inward)
 * driven deterministically by HiddenSurpriseScene's useFrame timeline.
 */
export function GoldenDoor({
  openProgress,
  isUnlockingSequence = false,
  onDoorClick,
}) {
  const leftHingeRef = useRef(null);
  const rightHingeRef = useRef(null);
  const seamGlowRef = useRef(null);
  const floorGlowRef = useRef(null);
  const backLightRef = useRef(null);
  const crestMatRef = useRef(null);
  const medallionMatRef = useRef(null);

  const leafWidth = 1.42;
  const doorHeight = 3.2;
  const maxOpenAngle = THREE.MathUtils.degToRad(82);

  const radialGlowTex = useMemo(() => createRadialGlowTexture(), []);

  const heartCrestGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.24);
    shape.bezierCurveTo(0.24, -0.05, 0.34, 0.2, 0.18, 0.34);
    shape.bezierCurveTo(0.08, 0.42, 0.02, 0.34, 0, 0.28);
    shape.bezierCurveTo(-0.02, 0.34, -0.08, 0.42, -0.18, 0.34);
    shape.bezierCurveTo(-0.34, 0.2, -0.24, -0.05, 0, -0.24);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
  }, []);

  const monogramTex = useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const grad = ctx.createRadialGradient(size * 0.42, size * 0.36, 16, size / 2, size / 2, size * 0.44);
    grad.addColorStop(0, '#f3dfa8');
    grad.addColorStop(0.55, '#c6a15b');
    grad.addColorStop(1, '#7d5c28');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.43, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFF0CC';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.395, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#3b260b';
    ctx.shadowColor = 'rgba(255,244,210,0.65)';
    ctx.shadowBlur = 2;
    ctx.font = '600 54px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B & M', size / 2, size / 2 + 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const panelTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, '#d8b976');
    grad.addColorStop(0.5, '#c6a15b');
    grad.addColorStop(1, '#9d7939');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 140; i += 1) {
      const y = (i / 140) * 512;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,244,210,0.14)' : 'rgba(94,68,24,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      heartCrestGeo.dispose();
      monogramTex.dispose();
      panelTex.dispose();
      radialGlowTex.dispose();
    };
  }, [heartCrestGeo, monogramTex, panelTex, radialGlowTex]);

  useFrame(({ clock }) => {
    const p = easeInOutCubic(Math.max(0, Math.min(1, openProgress.current)));

    if (leftHingeRef.current && rightHingeRef.current) {
      leftHingeRef.current.rotation.y = +maxOpenAngle * p;
      rightHingeRef.current.rotation.y = -maxOpenAngle * p;
    }

    const crestAlpha = Math.max(0, 1 - p * 4.5);
    if (crestMatRef.current) crestMatRef.current.opacity = crestAlpha;
    if (medallionMatRef.current) medallionMatRef.current.opacity = crestAlpha;

    if (seamGlowRef.current) {
      seamGlowRef.current.opacity = isUnlockingSequence
        ? 0.25 + p * 0.55
        : 0.2 + Math.sin(clock.elapsedTime * 1.4) * 0.04;
    }
    if (floorGlowRef.current) {
      floorGlowRef.current.opacity = isUnlockingSequence
        ? 0.22 + p * 0.42
        : 0.16;
    }
    if (backLightRef.current) {
      backLightRef.current.intensity = isUnlockingSequence
        ? 2.2 + p * 7.5
        : 1.2;
    }
  });

  const hingeHeights = [-1.05, 0.0, 1.05];

  return (
    <group
      position={[0, -0.2, -3.5]}
      name="mysterious-golden-door"
      onClick={(e) => {
        e.stopPropagation();
        if (onDoorClick) onDoorClick();
      }}
    >
      {/* Fixed outer antique-gold architectural frame */}
      <mesh position={[-1.52, 0, 0.12]}>
        <boxGeometry args={[0.22, doorHeight + 0.34, 0.4]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.86} />
      </mesh>
      <mesh position={[1.52, 0, 0.12]}>
        <boxGeometry args={[0.22, doorHeight + 0.34, 0.4]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.28} metalness={0.86} />
      </mesh>
      <mesh position={[0, doorHeight / 2 + 0.11, 0.12]}>
        <boxGeometry args={[3.32, 0.24, 0.44]} />
        <meshStandardMaterial color={SURPRISE_PALETTE.goldAntique} roughness={0.26} metalness={0.88} />
      </mesh>
      <mesh position={[0, -doorHeight / 2 - 0.01, 0.12]}>
        <boxGeometry args={[3.26, 0.05, 0.42]} />
        <meshStandardMaterial color="#9e7a3c" roughness={0.32} metalness={0.84} />
      </mesh>

      {/* Fixed hinge barrels */}
      {hingeHeights.map((y, idx) => (
        <group key={`fixed-hinges-${idx}`}>
          <mesh position={[-leafWidth - 0.01, y, 0.15]}>
            <cylinderGeometry args={[0.042, 0.042, 0.22, 12]} />
            <meshStandardMaterial color="#8c6930" roughness={0.28} metalness={0.9} />
          </mesh>
          <mesh position={[leafWidth + 0.01, y, 0.15]}>
            <cylinderGeometry args={[0.042, 0.042, 0.22, 12]} />
            <meshStandardMaterial color="#8c6930" roughness={0.28} metalness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Soft radial golden light leak down center seam & threshold floor */}
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[0.38, doorHeight + 0.2]} />
        <meshBasicMaterial
          ref={seamGlowRef}
          map={radialGlowTex}
          color={SURPRISE_PALETTE.amber}
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -doorHeight / 2 + 0.02, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 2.2]} />
        <meshBasicMaterial
          ref={floorGlowRef}
          map={radialGlowTex}
          color={SURPRISE_PALETTE.amber}
          transparent
          opacity={0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <pointLight
        ref={backLightRef}
        position={[0, 0.2, -0.55]}
        color="#ffd48a"
        intensity={1.2}
        distance={13}
        decay={1.5}
      />

      {/* LEFT MOVING DOOR LEAF */}
      <group ref={leftHingeRef} position={[-leafWidth, 0, 0.08]} name="left-door-hinge">
        <mesh position={[leafWidth / 2, 0, 0]}>
          <boxGeometry args={[leafWidth - 0.014, doorHeight, 0.13]} />
          <meshStandardMaterial map={panelTex} color="#C6A15B" roughness={0.25} metalness={0.85} />
        </mesh>
        {hingeHeights.map((y, idx) => (
          <mesh key={`left-strap-${idx}`} position={[0.16, y, 0.072]}>
            <boxGeometry args={[0.28, 0.075, 0.016]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}
        <mesh position={[leafWidth / 2, 0.7, 0.072]}>
          <boxGeometry args={[leafWidth - 0.28, 1.14, 0.028]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.9} />
        </mesh>
        <mesh position={[leafWidth / 2, -0.7, 0.072]}>
          <boxGeometry args={[leafWidth - 0.28, 1.14, 0.028]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.9} />
        </mesh>
        <mesh position={[leafWidth / 2, 0.7, 0.088]}>
          <boxGeometry args={[leafWidth - 0.44, 0.94, 0.016]} />
          <meshStandardMaterial map={panelTex} color="#A88442" roughness={0.28} metalness={0.84} />
        </mesh>
        <mesh position={[leafWidth / 2, -0.7, 0.088]}>
          <boxGeometry args={[leafWidth - 0.44, 0.94, 0.016]} />
          <meshStandardMaterial map={panelTex} color="#A88442" roughness={0.28} metalness={0.84} />
        </mesh>
        <mesh position={[leafWidth - 0.2, -0.1, 0.12]}>
          <sphereGeometry args={[0.062, 16, 12]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.2} metalness={0.95} />
        </mesh>
        <group position={[leafWidth, 0.56, 0.095]}>
          <mesh geometry={heartCrestGeo} scale={0.92}>
            <meshStandardMaterial
              ref={crestMatRef}
              color={SURPRISE_PALETTE.goldChampagne}
              roughness={0.22}
              metalness={0.92}
              transparent
              opacity={1}
            />
          </mesh>
          <mesh position={[0, 0.08, 0.058]}>
            <circleGeometry args={[0.16, 28]} />
            <meshStandardMaterial
              ref={medallionMatRef}
              map={monogramTex}
              roughness={0.22}
              metalness={0.5}
              transparent
              opacity={1}
            />
          </mesh>
        </group>
      </group>

      {/* RIGHT MOVING DOOR LEAF */}
      <group ref={rightHingeRef} position={[leafWidth, 0, 0.08]} name="right-door-hinge">
        <mesh position={[-leafWidth / 2, 0, 0]}>
          <boxGeometry args={[leafWidth - 0.014, doorHeight, 0.13]} />
          <meshStandardMaterial map={panelTex} color="#C6A15B" roughness={0.25} metalness={0.85} />
        </mesh>
        {hingeHeights.map((y, idx) => (
          <mesh key={`right-strap-${idx}`} position={[-0.16, y, 0.072]}>
            <boxGeometry args={[0.28, 0.075, 0.016]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}
        <mesh position={[-leafWidth / 2, 0.7, 0.072]}>
          <boxGeometry args={[leafWidth - 0.28, 1.14, 0.028]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.9} />
        </mesh>
        <mesh position={[-leafWidth / 2, -0.7, 0.072]}>
          <boxGeometry args={[leafWidth - 0.28, 1.14, 0.028]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.9} />
        </mesh>
        <mesh position={[-leafWidth / 2, 0.7, 0.088]}>
          <boxGeometry args={[leafWidth - 0.44, 0.94, 0.016]} />
          <meshStandardMaterial map={panelTex} color="#A88442" roughness={0.28} metalness={0.84} />
        </mesh>
        <mesh position={[-leafWidth / 2, -0.7, 0.088]}>
          <boxGeometry args={[leafWidth - 0.44, 0.94, 0.016]} />
          <meshStandardMaterial map={panelTex} color="#A88442" roughness={0.28} metalness={0.84} />
        </mesh>
        <mesh position={[-leafWidth + 0.2, -0.1, 0.12]}>
          <sphereGeometry args={[0.062, 16, 12]} />
          <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.2} metalness={0.95} />
        </mesh>
        <group position={[-leafWidth + 0.08, -0.22, 0.088]}>
          <mesh>
            <cylinderGeometry args={[0.068, 0.072, 0.022, 20]} />
            <meshStandardMaterial color={SURPRISE_PALETTE.goldChampagne} roughness={0.22} metalness={0.94} />
          </mesh>
          <mesh position={[0, 0.01, 0.014]}>
            <circleGeometry args={[0.022, 12]} />
            <meshBasicMaterial color="#090604" />
          </mesh>
          <mesh position={[0, -0.02, 0.014]}>
            <planeGeometry args={[0.018, 0.042]} />
            <meshBasicMaterial color="#090604" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
