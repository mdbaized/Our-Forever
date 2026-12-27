
import { Suspense } from 'react';
import { Sparkles } from '@react-three/drei';
import { EnvelopeReveal } from './components/EnvelopeReveal';

export function InvitationScene() {
    return (
        <group>
            <color attach="background" args={['#070707']} />
            <fog attach="fog" args={['#070707', 8, 20]} />

            {/* Lighting */}
            <ambientLight intensity={0.45} color="#fff0d5" />

            <spotLight
                position={[0, 5, 5]}
                intensity={3}
                angle={0.7}
                penumbra={1}
                color="#f5d49a"
            />

            <pointLight
                position={[-3, 1, 2]}
                intensity={2}
                color="#d6a85f"
                distance={10}
            />

            <pointLight
                position={[3, -1, -2]}
                intensity={1.5}
                color="#8d1422"
                distance={8}
            />

            {/* Golden Platform */}
            <mesh position={[0, -2.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[2.8, 96]} />
                <meshStandardMaterial
                    color="#17130e"
                    metalness={0.85}
                    roughness={0.25}
                />
            </mesh>

            <mesh position={[0, -1.96, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <torusGeometry args={[2.3, 0.018, 12, 120]} />
                <meshStandardMaterial
                    color="#d6b16c"
                    metalness={1}
                    emissive="#9c7137"
                    emissiveIntensity={0.8}
                />
            </mesh>

            {/* 3D Envelope */}
            <Suspense fallback={null}>
                <EnvelopeReveal />
            </Suspense>

            {/* Golden Particles */}
            <Sparkles
                count={110}
                scale={[8, 6, 6]}
                size={2}
                speed={0.2}
                opacity={0.65}
                color="#e8c47d"
            />
        </group>
    );
}
