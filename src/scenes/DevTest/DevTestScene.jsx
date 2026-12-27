
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useExperienceStore } from '../../store/experienceStore';

export function DevTestScene() {
    const objectRef = useRef(null);

    const isPaused = useExperienceStore(
        (state) => state.isPaused
    );

    // Central object animation
    useFrame((state, delta) => {
        if (!objectRef.current) return;

        // Slow movement when paused
        const speed = isPaused ? 0.08 : 0.35;

        objectRef.current.rotation.y += delta * speed;
        objectRef.current.rotation.x += delta * 0.08;
    });

    return (
        <group>

            {/* Floor */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -0.5, 0]}
                receiveShadow
            >
                <planeGeometry args={[30, 30]} />

                <meshStandardMaterial
                    color="#100e0c"
                    roughness={0.8}
                />
            </mesh>

            {/* Pedestal */}
            <mesh
                position={[0, -0.22, 0]}
                castShadow
                receiveShadow
            >
                <cylinderGeometry
                    args={[1.5, 1.8, 0.45, 64]}
                />

                <meshStandardMaterial
                    color="#29221a"
                    metalness={0.7}
                    roughness={0.3}
                />
            </mesh>

            {/* Golden Pedestal Ring */}
            <mesh position={[0, 0.015, 0]}>
                <torusGeometry
                    args={[1.55, 0.035, 16, 100]}
                />

                <meshStandardMaterial
                    color="#d6b46b"
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Rotating Central Object */}
            <group
                ref={objectRef}
                position={[0, 1.5, 0]}
            >
                <mesh castShadow>
                    <icosahedronGeometry args={[0.75, 1]} />

                    <meshPhysicalMaterial
                        color="#d6b46b"
                        metalness={0.9}
                        roughness={0.2}
                        clearcoat={1}
                    />
                </mesh>

                {/* Floating Golden Ring */}
                <mesh rotation={[Math.PI / 2.7, 0, 0]}>
                    <torusGeometry
                        args={[1.05, 0.035, 16, 100]}
                    />

                    <meshStandardMaterial
                        color="#f0d18b"
                        metalness={1}
                        roughness={0.2}
                    />
                </mesh>
            </group>

            {/* Left Pillar */}
            <mesh
                position={[-3, 1, 0]}
                castShadow
            >
                <cylinderGeometry args={[0.16, 0.16, 3, 32]} />

                <meshStandardMaterial
                    color="#80643b"
                    metalness={0.75}
                    roughness={0.3}
                />
            </mesh>

            {/* Right Pillar */}
            <mesh
                position={[3, 1, 0]}
                castShadow
            >
                <cylinderGeometry args={[0.16, 0.16, 3, 32]} />

                <meshStandardMaterial
                    color="#80643b"
                    metalness={0.75}
                    roughness={0.3}
                />
            </mesh>

            {/* Directional Light for Shadows */}
            <directionalLight
                position={[4, 8, 5]}
                intensity={1.5}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
            />

        </group>
    );
}
