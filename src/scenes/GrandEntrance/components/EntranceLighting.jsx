
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export function EntranceLighting({ animationStateRef }) {
    const glowLight = useRef();
    const glowMaterial = useRef();
    const spotlight = useRef();
    const groundLight = useRef();

    // Responsive lighting quality
    const screenWidth = useThree((state) => state.size.width);
    const isMobile = screenWidth < 768;

    useFrame(({ clock }) => {
        const time = clock.elapsedTime;

        const progress = THREE.MathUtils.clamp(
            animationStateRef?.current?.lightIntensity ?? 0,
            0,
            1
        );

        const pulse = Math.sin(time * 1.2) * 0.08;

        // Main golden glow
        if (glowLight.current) {
            glowLight.current.intensity =
                0.35 + progress * (2.2 + pulse);
        }

        // Cinematic spotlight
        if (spotlight.current) {
            spotlight.current.intensity =
                3 + progress * 32;
        }

        // Ground reflection
        if (groundLight.current) {
            groundLight.current.intensity =
                0.25 + progress * 1.4;
        }

        // Animated golden glow panel
        if (glowMaterial.current) {
            glowMaterial.current.opacity =
                0.06 + progress * (0.24 + pulse * 0.2);
        }
    });

    return (
        <group>
            {/* ==================================================
                MAIN GOLDEN GLOW
            ================================================== */}

            <pointLight
                ref={glowLight}
                position={[0, 2.4, -1.5]}
                color="#FFD58A"
                intensity={0.35}
                distance={10}
                decay={2}
            />

            {/* ==================================================
                CINEMATIC SPOTLIGHT
            ================================================== */}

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

            {/* ==================================================
                SIDE GOLDEN RIM LIGHTS
                Keep on desktop to preserve palace lighting.
                Disable on mobile to reduce light calculations.
            ================================================== */}

            {!isMobile && (
                <>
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
                </>
            )}

            {/* ==================================================
                ANIMATED GOLDEN GLOW PANEL
            ================================================== */}

            <mesh
                position={[0, 2.4, -1.35]}
            >
                <planeGeometry args={[4.2, 4.5]} />

                <meshBasicMaterial
                    ref={glowMaterial}
                    color="#D99B45"
                    transparent
                    opacity={0.06}
                    side={THREE.FrontSide}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>

            {/* ==================================================
                GROUND REFLECTION
            ================================================== */}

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
