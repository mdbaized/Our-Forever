
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function EntranceLighting({ animationStateRef }) {
    const glowLight = useRef();
    const glowMaterial = useRef();
    const spotlight = useRef();
    const groundLight = useRef();

    useFrame(({ clock }) => {
        const time = clock.elapsedTime;

        const progress = THREE.MathUtils.clamp(
            animationStateRef?.current?.lightIntensity ?? 0,
            0,
            1
        );

        const pulse = Math.sin(time * 1.2) * 0.08;

        if (glowLight.current) {
            glowLight.current.intensity =
                0.35 + progress * (2.2 + pulse);
        }

        if (spotlight.current) {
            spotlight.current.intensity = 3 + progress * 32;
        }

        if (groundLight.current) {
            groundLight.current.intensity = 0.25 + progress * 1.4;
        }

        if (glowMaterial.current) {
            glowMaterial.current.opacity =
                0.06 + progress * (0.24 + pulse * 0.2);
        }
    });

    return (
        <group>
            {/* Main golden glow */}
            <pointLight
                ref={glowLight}
                position={[0, 2.4, -1.5]}
                color="#FFD58A"
                intensity={0.35}
                distance={10}
                decay={2}
            />

            {/* Cinematic spotlight */}
            <spotLight
                ref={spotlight}
                position={[0, 3.5, 3]}
                color="#E8B967"
                intensity={3}
                angle={0.65}
                penumbra={0.85}
                distance={12}
                decay={2}
            />

            {/* Left golden rim */}
            <pointLight
                position={[-3, 2.5, 0.5]}
                color="#B88A43"
                intensity={1.2}
                distance={6}
                decay={2}
            />

            {/* Right golden rim */}
            <pointLight
                position={[3, 2.5, 0.5]}
                color="#B88A43"
                intensity={1.2}
                distance={6}
                decay={2}
            />

            {/* Animated golden glow panel */}
            <mesh position={[0, 2.4, -1.35]}>
                <planeGeometry args={[4.2, 4.5]} />
                <meshBasicMaterial
                    ref={glowMaterial}
                    color="#D99B45"
                    transparent
                    opacity={0.06}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

            {/* Ground reflection */}
            <pointLight
                ref={groundLight}
                position={[0, 0.15, 1]}
                color="#C99A52"
                intensity={0.25}
                distance={5}
                decay={2}
            />
        </group>
    );
}

export default EntranceLighting;
