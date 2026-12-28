
import { useThree } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';

const GOLD = '#C89D4C';

const GOLD_INLAY_MATERIAL = {
    color: GOLD,
    metalness: 0.92,
    roughness: 0.25,
};

const CROSS_INLAY_MATERIAL = {
    color: '#92703D',
    metalness: 0.85,
    roughness: 0.32,
};

function GoldInlay({ x, width = 0.025 }) {
    return (
        <mesh
            position={[x, -0.083, -1]}
            castShadow={false}
            receiveShadow={false}
        >
            <boxGeometry args={[width, 0.012, 18]} />
            <meshStandardMaterial {...GOLD_INLAY_MATERIAL} />
        </mesh>
    );
}

function CrossFloorInlay({ z }) {
    return (
        <mesh
            position={[0, -0.083, z]}
            castShadow={false}
            receiveShadow={false}
        >
            <boxGeometry args={[3.7, 0.009, 0.012]} />
            <meshStandardMaterial {...CROSS_INLAY_MATERIAL} />
        </mesh>
    );
}

// ======================================================
// ROYAL MARBLE FLOOR
// Responsive reflection quality for mobile and desktop
// ======================================================

export function RoyalMarbleFloor() {
    const screenWidth = useThree((state) => state.size.width);

    const isMobile = screenWidth < 768;

    // Mobile: lower GPU rendering cost
    // Desktop: preserve higher reflection quality
    const reflectionSettings = isMobile
        ? {
            mirror: 0.18,
            blur: [64, 16],
            resolution: 128,
            mixBlur: 1,
            mixStrength: 0.45,
            roughness: 0.36,
        }
        : {
            mirror: 0.28,
            blur: [128, 32],
            resolution: 256,
            mixBlur: 1,
            mixStrength: 0.6,
            roughness: 0.3,
        };

    return (
        <group
            name="royal-obsidian-marble-floor"
            dispose={null}
        >

            {/* ==================================================
                RESPONSIVE BLACK REFLECTIVE MARBLE FLOOR
            ================================================== */}

            <mesh
                position={[0, -0.09, -1]}
                rotation={[-Math.PI / 2, 0, 0]}
                castShadow={false}
                receiveShadow={false}
            >
                <planeGeometry args={[12, 18]} />

                <MeshReflectorMaterial
                    {...reflectionSettings}
                    depthScale={0.08}
                    minDepthThreshold={0.2}
                    maxDepthThreshold={1}
                    metalness={0.65}
                    color="#090909"
                />
            </mesh>

            {/* ==================================================
                MAIN CHAMPAGNE-GOLD AISLE BORDERS
            ================================================== */}

            <GoldInlay x={-1.85} width={0.035} />
            <GoldInlay x={1.85} width={0.035} />

            {/* Thin parallel accents */}

            <GoldInlay x={-1.96} width={0.009} />
            <GoldInlay x={1.96} width={0.009} />

            {/* ==================================================
                MARBLE PANEL DIVISIONS
            ================================================== */}

            <CrossFloorInlay z={2.5} />
            <CrossFloorInlay z={-2.5} />
            <CrossFloorInlay z={-5.8} />

            {/* ==================================================
                FRONT ENTRANCE THRESHOLD
            ================================================== */}

            <mesh
                position={[0, -0.082, 7.2]}
                castShadow={false}
                receiveShadow={false}
            >
                <boxGeometry args={[3.95, 0.015, 0.045]} />
                <meshStandardMaterial {...GOLD_INLAY_MATERIAL} />
            </mesh>

        </group>
    );
}

export default RoyalMarbleFloor;
