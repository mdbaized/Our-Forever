
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function GoldenParticles({
    count = 55,
    animationStateRef,
}) {
    const particlesRef = useRef();
    const materialRef = useRef();

    const particles = useMemo(() => {
        const basePositions = new Float32Array(count * 3);
        const positions = new Float32Array(count * 3);
        const speeds = new Float32Array(count);
        const phases = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const index = i * 3;

            basePositions[index] = (Math.random() - 0.5) * 7;
            basePositions[index + 1] = Math.random() * 5;
            basePositions[index + 2] = (Math.random() - 0.5) * 4;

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
    }, [count]);

    useFrame(({ clock }, delta) => {
        const points = particlesRef.current;
        if (!points) return;

        const time = clock.elapsedTime;

        const doorProgress = THREE.MathUtils.clamp(
            animationStateRef?.current?.doorOpen ?? 0,
            0,
            1
        );

        // Particles gradually become brighter as the doors open
        if (materialRef.current) {
            materialRef.current.opacity = THREE.MathUtils.damp(
                materialRef.current.opacity,
                0.12 + doorProgress * 0.73,
                2,
                delta
            );
        }

        const attribute = points.geometry.attributes.position;
        const array = attribute.array;

        for (let i = 0; i < count; i++) {
            const index = i * 3;

            array[index] =
                particles.basePositions[index] +
                Math.sin(time * 0.5 + particles.phases[i]) * 0.12;

            array[index + 1] =
                (particles.basePositions[index + 1] +
                    time * particles.speeds[i]) % 5;

            array[index + 2] =
                particles.basePositions[index + 2] +
                Math.cos(time * 0.35 + particles.phases[i]) * 0.08;
        }

        attribute.needsUpdate = true;
    });

    return (
        <points ref={particlesRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={count}
                    array={particles.positions}
                    itemSize={3}
                />
            </bufferGeometry>

            <pointsMaterial
                ref={materialRef}
                color="#E8C27A"
                size={0.035}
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
