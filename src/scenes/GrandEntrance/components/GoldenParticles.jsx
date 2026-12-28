
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// ======================================================
// GOLDEN PARTICLES
// Responsive particle count and optimized animation
// ======================================================

export function GoldenParticles({
    count = 55,
    animationStateRef,
}) {
    const particlesRef = useRef(null);
    const materialRef = useRef(null);

    // Detect mobile and desktop viewport
    const screenWidth = useThree((state) => state.size.width);
    const isMobile = screenWidth < 768;

    // Reduce particle count on mobile
    const particleCount = isMobile
        ? Math.max(24, Math.floor(count * 0.5))
        : count;

    // ======================================================
    // GENERATE PARTICLE DATA
    // ======================================================

    const particles = useMemo(() => {
        const basePositions = new Float32Array(particleCount * 3);
        const positions = new Float32Array(particleCount * 3);
        const speeds = new Float32Array(particleCount);
        const phases = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
            const index = i * 3;

            basePositions[index] =
                (Math.random() - 0.5) * 7;

            basePositions[index + 1] =
                Math.random() * 5;

            basePositions[index + 2] =
                (Math.random() - 0.5) * 4;

            positions[index] = basePositions[index];
            positions[index + 1] = basePositions[index + 1];
            positions[index + 2] = basePositions[index + 2];

            speeds[i] = 0.15 + Math.random() * 0.3;

            phases[i] = Math.random() * Math.PI * 2;
        }

        return {
            basePositions,
            positions,
            speeds,
            phases,
        };
    }, [particleCount]);

    // ======================================================
    // ANIMATION
    // ======================================================

    useFrame(({ clock }, delta) => {
        const points = particlesRef.current;

        if (!points) return;

        const time = clock.elapsedTime;

        const doorProgress = THREE.MathUtils.clamp(
            animationStateRef?.current?.doorOpen ?? 0,
            0,
            1
        );

        // Smooth particle brightness transition
        if (materialRef.current) {
            const targetOpacity =
                0.12 + doorProgress * 0.73;

            materialRef.current.opacity =
                THREE.MathUtils.damp(
                    materialRef.current.opacity,
                    targetOpacity,
                    2,
                    delta
                );
        }

        const attribute =
            points.geometry.attributes.position;

        const array = attribute.array;

        const {
            basePositions,
            speeds,
            phases,
        } = particles;

        // Update only the active particle count
        for (let i = 0; i < particleCount; i++) {
            const index = i * 3;

            const phase = phases[i];

            // Horizontal floating movement
            array[index] =
                basePositions[index] +
                Math.sin(time * 0.5 + phase) * 0.12;

            // Vertical floating movement
            array[index + 1] =
                (
                    basePositions[index + 1] +
                    time * speeds[i]
                ) % 5;

            // Gentle depth movement
            array[index + 2] =
                basePositions[index + 2] +
                Math.cos(time * 0.35 + phase) * 0.08;
        }

        attribute.needsUpdate = true;
    });

    // ======================================================
    // PARTICLE RENDERING
    // ======================================================

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    key={particleCount}
                    attach="attributes-position"
                    count={particleCount}
                    array={particles.positions}
                    itemSize={3}
                />
            </bufferGeometry>

            <pointsMaterial
                ref={materialRef}
                color="#E8C27A"
                size={isMobile ? 0.03 : 0.035}
                transparent
                opacity={0.12}
                sizeAttenuation
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

export default GoldenParticles;
