
import { MeshReflectorMaterial } from '@react-three/drei';

const GOLD = '#C89D4C';

function GoldInlay({ x, width = 0.025 }) {
    return (
        <mesh position={[x, -0.083, -1]}>
            <boxGeometry args={[width, 0.012, 18]} />
            <meshStandardMaterial
                color={GOLD}
                metalness={0.95}
                roughness={0.22}
            />
        </mesh>
    );
}

function CrossFloorInlay({ z }) {
    return (
        <mesh position={[0, -0.083, z]}>
            <boxGeometry args={[3.7, 0.009, 0.012]} />
            <meshStandardMaterial
                color="#92703D"
                metalness={0.9}
                roughness={0.3}
            />
        </mesh>
    );
}

export function RoyalMarbleFloor() {
    return (
        <group name="royal-obsidian-marble-floor">

            {/* Deep obsidian-black reflective marble */}
            <mesh
                position={[0, -0.09, -1]}
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
            >
                <planeGeometry args={[12, 18]} />

                <MeshReflectorMaterial
                    mirror={0.45}
                    blur={[300, 100]}
                    resolution={512}
                    mixBlur={0.85}
                    mixStrength={0.9}
                    roughness={0.25}
                    depthScale={0.15}
                    minDepthThreshold={0.15}
                    maxDepthThreshold={1}
                    metalness={0.78}
                    color="#090909"
                />
            </mesh>

            {/* Main straight champagne-gold aisle borders */}
            <GoldInlay x={-1.85} width={0.035} />
            <GoldInlay x={1.85} width={0.035} />

            {/* Thin parallel architectural accents */}
            <GoldInlay x={-1.96} width={0.009} />
            <GoldInlay x={1.96} width={0.009} />

            {/* Subtle straight marble panel divisions */}
            <CrossFloorInlay z={2.5} />
            <CrossFloorInlay z={-2.5} />
            <CrossFloorInlay z={-5.8} />

            {/* Front entrance threshold */}
            <mesh position={[0, -0.082, 7.2]}>
                <boxGeometry args={[3.95, 0.015, 0.045]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

        </group>
    );
}

export default RoyalMarbleFloor;
