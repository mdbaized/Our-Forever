
import { Text } from '@react-three/drei';

export function GoldenCrest() {
    return (
        <group name="golden-crest" position={[0, 5.12, 0.12]}>

            {/* Outer golden ring */}
            <mesh>
                <torusGeometry args={[0.27, 0.035, 16, 64]} />
                <meshStandardMaterial
                    color="#D4AF68"
                    metalness={0.95}
                    roughness={0.18}
                />
            </mesh>

            {/* Inner dark medallion */}
            <mesh position={[0, 0, -0.025]}>
                <circleGeometry args={[0.235, 64]} />
                <meshStandardMaterial
                    color="#17120C"
                    metalness={0.75}
                    roughness={0.3}
                />
            </mesh>

            {/* Inner decorative ring */}
            <mesh position={[0, 0, 0.015]}>
                <torusGeometry args={[0.205, 0.009, 12, 64]} />
                <meshStandardMaterial
                    color="#B89553"
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* B & M monogram */}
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

            {/* Small top ornament */}
            <mesh position={[0, 0.34, 0]}>
                <octahedronGeometry args={[0.055]} />
                <meshStandardMaterial
                    color="#E8C77E"
                    metalness={0.95}
                    roughness={0.18}
                />
            </mesh>

            {/* Golden glow */}
            <pointLight
                position={[0, 0, 0.2]}
                color="#E8B967"
                intensity={0.65}
                distance={1.8}
            />

        </group>
    );
}

export default GoldenCrest;
