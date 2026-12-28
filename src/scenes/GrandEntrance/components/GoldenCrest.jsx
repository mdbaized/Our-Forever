
import { useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

// ======================================================
// SHARED MATERIALS
// ======================================================

const OUTER_GOLD_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#D4AF68',
  metalness: 0.95,
  roughness: 0.18,
  emissive: '#5A3B12',
  emissiveIntensity: 0.12,
});

const MEDALLION_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#17120C',
  metalness: 0.75,
  roughness: 0.3,
});

const INNER_GOLD_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#B89553',
  metalness: 0.95,
  roughness: 0.2,
  emissive: '#65461B',
  emissiveIntensity: 0.1,
});

const ORNAMENT_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#E8C77E',
  metalness: 0.95,
  roughness: 0.18,
  emissive: '#76501D',
  emissiveIntensity: 0.15,
});

// ======================================================
// LOW-POLY SHARED GEOMETRIES
// ======================================================

const OUTER_RING_GEOMETRY = new THREE.TorusGeometry(
  0.27,
  0.035,
  8,
  32
);

const MEDALLION_GEOMETRY = new THREE.CircleGeometry(
  0.235,
  32
);

const INNER_RING_GEOMETRY = new THREE.TorusGeometry(
  0.205,
  0.009,
  6,
  32
);

const TOP_ORNAMENT_GEOMETRY = new THREE.OctahedronGeometry(
  0.055,
  0
);

// ======================================================
// GOLDEN B & M CREST
// ======================================================

export function GoldenCrest() {
  const screenWidth = useThree((state) => state.size.width);
  const isMobile = screenWidth < 768;

  return (
    <group
      name="golden-crest"
      position={[0, 5.12, 0.12]}
      dispose={null}
    >
      {/* ==========================================
          OUTER GOLDEN RING
      ========================================== */}

      <mesh
        geometry={OUTER_RING_GEOMETRY}
        material={OUTER_GOLD_MATERIAL}
      />

      {/* ==========================================
          INNER DARK MEDALLION
      ========================================== */}

      <mesh
        geometry={MEDALLION_GEOMETRY}
        material={MEDALLION_MATERIAL}
        position={[0, 0, -0.025]}
      />

      {/* ==========================================
          INNER DECORATIVE GOLD RING
      ========================================== */}

      <mesh
        geometry={INNER_RING_GEOMETRY}
        material={INNER_GOLD_MATERIAL}
        position={[0, 0, 0.015]}
      />

      {/* ==========================================
          B & M MONOGRAM
      ========================================== */}

      <Text
        position={[0, 0, 0.035]}
        fontSize={0.145}
        color="#E8C77E"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.025}
        outlineWidth={0.002}
        outlineColor="#6F4C1D"
      >
        B &amp; M
      </Text>

      {/* ==========================================
          SMALL TOP ORNAMENT
      ========================================== */}

      <mesh
        geometry={TOP_ORNAMENT_GEOMETRY}
        material={ORNAMENT_MATERIAL}
        position={[0, 0.34, 0]}
      />

      {/* ==========================================
          GOLDEN CREST LIGHT
          Desktop only
      ========================================== */}

      {!isMobile && (
        <pointLight
          position={[0, 0, 0.2]}
          color="#E8B967"
          intensity={0.65}
          distance={1.8}
          decay={2}
        />
      )}
    </group>
  );
}

export default GoldenCrest;
