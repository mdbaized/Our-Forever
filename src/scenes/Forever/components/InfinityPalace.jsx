
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// ======================================================
// INFINITY CURVE
// ======================================================

function createInfinityCurve() {
    const points = [];

    for (let i = 0; i <= 320; i += 1) {
        const t = (i / 320) * Math.PI * 2;
        const denominator = 1 + Math.cos(t) ** 2;

        const x = (3.15 * Math.sin(t)) / denominator;
        const y = (1.65 * Math.sin(t) * Math.cos(t)) / denominator;

        points.push(
            new THREE.Vector3(x, y, 0)
        );
    }

    return new THREE.CatmullRomCurve3(
        points,
        true,
        'centripetal'
    );
}

// ======================================================
// CELESTIAL RING ENGRAVINGS
// ======================================================

function createRingEngravings() {
    const positions = [];
    const count = 72;

    for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;

        const outerRadius = 3.17;
        const innerRadius =
            i % 6 === 0 ? 3.04 : 3.10;

        positions.push(
            Math.cos(angle) * innerRadius,
            Math.sin(angle) * innerRadius,
            0,

            Math.cos(angle) * outerRadius,
            Math.sin(angle) * outerRadius,
            0
        );
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );

    return geometry;
}

// ======================================================
// STAR FIELD
// ======================================================

function StarField({ reducedMotion = false }) {
    const pointsRef = useRef(null);
    const materialRef = useRef(null);

    const { size } = useThree();

    const count = size.width < 768 ? 85 : 180;

    const geometry = useMemo(() => {
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i += 1) {
            positions[i * 3] =
                (Math.random() - 0.5) * 25;

            positions[i * 3 + 1] =
                Math.random() * 12 - 1;

            positions[i * 3 + 2] =
                -Math.random() * 34 + 5;
        }

        const result = new THREE.BufferGeometry();

        result.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        return result;
    }, [count]);

    useFrame((state, delta) => {
        if (reducedMotion) return;
        if (pointsRef.current) {
            pointsRef.current.rotation.y += delta * 0.006;
        }

        if (materialRef.current) {
            const time = state.clock.elapsedTime;

            materialRef.current.opacity =
                0.62 + Math.sin(time * 1.5) * 0.12;
        }
    });

    return (
        <points
            ref={pointsRef}
            geometry={geometry}
            frustumCulled={false}
        >
            <pointsMaterial
                ref={materialRef}
                color="#E8C77E"
                size={0.045}
                transparent
                opacity={0.62}
                sizeAttenuation
                depthWrite={false}
                fog={false}
            />
        </points>
    );
}

// ======================================================
// ATMOSPHERIC GOLDEN STARDUST
// ======================================================

function AtmosphericStardust({ reducedMotion = false }) {
    const pointsRef = useRef(null);
    const materialRef = useRef(null);

    const { size } = useThree();

    const count = size.width < 768 ? 32 : 64;

    const dust = useMemo(() => {
        const positions = new Float32Array(count * 3);
        const speeds = new Float32Array(count);

        for (let i = 0; i < count; i += 1) {
            positions[i * 3] =
                (Math.random() - 0.5) * 17;

            positions[i * 3 + 1] =
                Math.random() * 9 - 2;

            positions[i * 3 + 2] =
                -14 - Math.random() * 13;

            speeds[i] =
                0.025 + Math.random() * 0.045;
        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        geometry.attributes.position.setUsage(
            THREE.DynamicDrawUsage
        );

        return {
            geometry,
            speeds,
        };
    }, [count]);

    useFrame((state, delta) => {
        if (reducedMotion) return;
        if (!pointsRef.current) return;

        const positions =
            pointsRef.current.geometry.attributes.position;

        const time = state.clock.elapsedTime;

        for (let i = 0; i < count; i += 1) {
            positions.array[i * 3 + 1] +=
                dust.speeds[i] * delta;

            positions.array[i * 3] +=
                Math.sin(time * 0.35 + i) *
                delta *
                0.012;

            if (positions.array[i * 3 + 1] > 7) {
                positions.array[i * 3 + 1] = -2;
            }
        }

        positions.needsUpdate = true;

        if (materialRef.current) {
            materialRef.current.opacity =
                0.42 + Math.sin(time * 1.1) * 0.08;
        }
    });

    return (
        <points
            ref={pointsRef}
            geometry={dust.geometry}
            frustumCulled={false}
        >
            <pointsMaterial
                ref={materialRef}
                color="#D6B36B"
                size={0.026}
                transparent
                opacity={0.42}
                sizeAttenuation
                depthWrite={false}
                fog={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

// ======================================================
// GOLDEN STARDUST ALONG THE INFINITY CURVE
// ======================================================

function StardustStream({ curve, reducedMotion = false }) {
    const pointsRef = useRef(null);

    const particleCount = 72;

    const geometry = useMemo(() => {
        const positions = new Float32Array(
            particleCount * 3
        );

        const result = new THREE.BufferGeometry();

        result.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        result.attributes.position.setUsage(
            THREE.DynamicDrawUsage
        );

        return result;
    }, []);

    useFrame((state) => {
        if (reducedMotion) return;
        if (!pointsRef.current) return;

        const attribute =
            pointsRef.current.geometry.attributes.position;

        const positions = attribute.array;
        const time = state.clock.elapsedTime;

        for (let i = 0; i < particleCount; i += 1) {
            const progress =
                (i / particleCount + time * 0.025) % 1;

            const point = curve.getPointAt(progress);
            const tangent = curve.getTangentAt(progress);

            const wave =
                Math.sin(
                    progress * Math.PI * 18 - time * 2.2
                ) * 0.065;

            const normalX = -tangent.y;
            const normalY = tangent.x;

            positions[i * 3] =
                point.x + normalX * wave;

            positions[i * 3 + 1] =
                point.y + normalY * wave;

            positions[i * 3 + 2] =
                Math.sin(
                    progress * Math.PI * 24 - time * 2
                ) * 0.075;
        }

        attribute.needsUpdate = true;
    });

    return (
        <points
            ref={pointsRef}
            geometry={geometry}
            frustumCulled={false}
        >
            <pointsMaterial
                color="#FFF0C7"
                size={0.038}
                transparent
                opacity={0.92}
                sizeAttenuation
                depthWrite={false}
                fog={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

// ======================================================
// FLUTED OBSIDIAN AND GOLD PALACE COLUMN
// ======================================================

function PalaceColumn({ position }) {
    const fluteAngles = Array.from(
        { length: 10 },
        (_, index) => (index / 10) * Math.PI * 2
    );

    return (
        <group position={position}>

            {/* Main obsidian marble body */}

            <mesh>
                <cylinderGeometry
                    args={[0.17, 0.21, 3.05, 24]}
                />

                <meshPhysicalMaterial
                    color="#171416"
                    metalness={0.72}
                    roughness={0.29}
                    clearcoat={0.45}
                    clearcoatRoughness={0.25}
                />
            </mesh>

            {/* Golden vertical flutes */}

            {fluteAngles.map((angle, index) => (
                <mesh
                    key={index}
                    position={[
                        Math.sin(angle) * 0.175,
                        0,
                        Math.cos(angle) * 0.175,
                    ]}
                >
                    <cylinderGeometry
                        args={[0.012, 0.012, 2.65, 6]}
                    />

                    <meshStandardMaterial
                        color="#D6B36B"
                        metalness={0.95}
                        roughness={0.22}
                    />
                </mesh>
            ))}

            {/* Upper capital */}

            <mesh position={[0, 1.57, 0]}>
                <cylinderGeometry
                    args={[0.30, 0.22, 0.16, 28]}
                />

                <meshStandardMaterial
                    color="#C89D4C"
                    metalness={0.92}
                    roughness={0.21}
                />
            </mesh>

            <mesh position={[0, 1.72, 0]}>
                <cylinderGeometry
                    args={[0.25, 0.29, 0.12, 28]}
                />

                <meshStandardMaterial
                    color="#8C6736"
                    metalness={0.87}
                    roughness={0.26}
                />
            </mesh>

            {/* Lower stepped base */}

            <mesh position={[0, -1.56, 0]}>
                <cylinderGeometry
                    args={[0.29, 0.32, 0.17, 28]}
                />

                <meshStandardMaterial
                    color="#B58A49"
                    metalness={0.9}
                    roughness={0.24}
                />
            </mesh>

            <mesh position={[0, -1.69, 0]}>
                <cylinderGeometry
                    args={[0.35, 0.35, 0.11, 28]}
                />

                <meshStandardMaterial
                    color="#5D4528"
                    metalness={0.85}
                    roughness={0.3}
                />
            </mesh>

            {/* Decorative gold collar */}

            <mesh position={[0, 1.43, 0]}>
                <torusGeometry
                    args={[0.205, 0.018, 8, 32]}
                />

                <meshBasicMaterial color="#F1D69B" />
            </mesh>

        </group>
    );
}

// ======================================================
// THREE-TIER CIRCULAR MARBLE DAIS
// ======================================================

function InfinityDais() {
    return (
        <group position={[0, -1.78, -8]}>

            {/* Bottom step */}

            <mesh>
                <cylinderGeometry
                    args={[3.38, 3.48, 0.14, 64]}
                />

                <meshPhysicalMaterial
                    color="#171315"
                    metalness={0.7}
                    roughness={0.3}
                    clearcoat={0.5}
                />
            </mesh>

            {/* Outer gold rim */}

            <mesh position={[0, 0.075, 0]}>
                <torusGeometry
                    args={[3.35, 0.025, 8, 96]}
                />

                <meshStandardMaterial
                    color="#C89D4C"
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Middle step */}

            <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry
                    args={[3.13, 3.25, 0.13, 64]}
                />

                <meshPhysicalMaterial
                    color="#272024"
                    metalness={0.76}
                    roughness={0.27}
                    clearcoat={0.55}
                />
            </mesh>

            {/* Middle gold ring */}

            <mesh position={[0, 0.21, 0]}>
                <torusGeometry
                    args={[3.10, 0.019, 8, 96]}
                />

                <meshStandardMaterial
                    color="#E8C77E"
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Top step */}

            <mesh position={[0, 0.265, 0]}>
                <cylinderGeometry
                    args={[2.88, 3.05, 0.10, 64]}
                />

                <meshPhysicalMaterial
                    color="#171315"
                    metalness={0.82}
                    roughness={0.24}
                    clearcoat={0.65}
                />
            </mesh>

            {/* Inner gold ring */}

            <mesh position={[0, 0.318, 0]}>
                <torusGeometry
                    args={[2.82, 0.016, 8, 96]}
                />

                <meshBasicMaterial color="#D6B36B" />
            </mesh>

            {/* Central radial glow */}

            <mesh position={[0, 0.325, 0]}>
                <circleGeometry args={[2.35, 64]} />

                <meshBasicMaterial
                    color="#A87939"
                    transparent
                    opacity={0.075}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>

        </group>
    );
}

// ======================================================
// GOLDEN BRASS FLOOR LANTERN
// ======================================================

function BrassLantern() {
    return (
        <group>

            {/* Base */}

            <mesh position={[0, 0.055, 0]}>
                <cylinderGeometry
                    args={[0.14, 0.18, 0.11, 12]}
                />

                <meshStandardMaterial
                    color="#A87939"
                    metalness={0.95}
                    roughness={0.22}
                />
            </mesh>

            {/* Glowing glass */}

            <mesh position={[0, 0.235, 0]}>
                <cylinderGeometry
                    args={[0.105, 0.115, 0.25, 8]}
                />

                <meshStandardMaterial
                    color="#FFC77B"
                    emissive="#FFC77B"
                    emissiveIntensity={1.65}
                    transparent
                    opacity={0.88}
                    metalness={0.25}
                    roughness={0.19}
                />
            </mesh>

            {/* Upper cap */}

            <mesh position={[0, 0.38, 0]}>
                <cylinderGeometry
                    args={[0.15, 0.12, 0.07, 12]}
                />

                <meshStandardMaterial
                    color="#C89D4C"
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Crown */}

            <mesh position={[0, 0.45, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />

                <meshBasicMaterial color="#FFF0C7" />
            </mesh>

            {/* Protective brass bars */}

            {Array.from({ length: 4 }, (_, index) => {
                const angle =
                    (index / 4) * Math.PI * 2;

                return (
                    <mesh
                        key={index}
                        position={[
                            Math.sin(angle) * 0.115,
                            0.235,
                            Math.cos(angle) * 0.115,
                        ]}
                    >
                        <boxGeometry
                            args={[0.018, 0.27, 0.018]}
                        />

                        <meshStandardMaterial
                            color="#D6B36B"
                            metalness={0.95}
                            roughness={0.2}
                        />
                    </mesh>
                );
            })}

        </group>
    );
}

// ======================================================
// GLOSSY GOLDEN PATHWAY
// ======================================================

function GoldenPath() {
    const lanternPositions = [
        7,
        3,
        -1,
        -5,
        -9,
        -13,
    ];

    return (
        <group position={[0, -1.82, -9]}>

            {/* Glossy black marble pathway */}

            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[5.2, 34]} />

                <meshPhysicalMaterial
                    color="#171315"
                    metalness={0.68}
                    roughness={0.2}
                    clearcoat={0.9}
                    clearcoatRoughness={0.13}
                />
            </mesh>

            {/* Golden side borders */}

            {[-2.45, 2.45].map((x) => (
                <mesh
                    key={x}
                    position={[x, 0.018, 0]}
                >
                    <boxGeometry
                        args={[0.045, 0.035, 34]}
                    />

                    <meshStandardMaterial
                        color="#C89D4C"
                        metalness={0.95}
                        roughness={0.18}
                        emissive="#6B4518"
                        emissiveIntensity={0.28}
                    />
                </mesh>
            ))}

            {/* Horizontal pathway engravings */}

            {Array.from({ length: 12 }, (_, index) => (
                <mesh
                    key={index}
                    position={[0, 0.022, 8 - index * 3]}
                >
                    <boxGeometry
                        args={[4.65, 0.018, 0.022]}
                    />

                    <meshBasicMaterial
                        color="#A87939"
                        transparent
                        opacity={0.42}
                    />
                </mesh>
            ))}

            {/* Brass lanterns along both sides */}

            {[-1, 1].map((side) =>
                lanternPositions.map((z) => (
                    <group
                        key={`${side}-${z}`}
                        position={[side * 2.03, 0.035, z]}
                    >
                        <BrassLantern />
                    </group>
                ))
            )}

            {/* Warm lantern illumination */}

            {[-1, 1].map((side) =>
                [5, -3, -11].map((z) => (
                    <pointLight
                        key={`${side}-${z}`}
                        position={[side * 2.03, 0.45, z]}
                        color="#FFC77B"
                        intensity={0.32}
                        distance={3.5}
                        decay={2}
                    />
                ))
            )}

        </group>
    );
}

// ======================================================
// CENTRAL GOLDEN INFINITY SCULPTURE
// ======================================================

function GoldenInfinity({
    dimmed = false,
    reducedMotion = false,
}) {
    const groupRef = useRef(null);
    const glowRef = useRef(null);

    const curve = useMemo(
        () => createInfinityCurve(),
        []
    );

    const infinityGeometry = useMemo(
        () => new THREE.TubeGeometry(
            curve,
            320,
            0.085,
            12,
            true
        ),
        [curve]
    );

    const engravingGeometry = useMemo(
        () => createRingEngravings(),
        []
    );

    useFrame((state) => {
        if (reducedMotion) return;
        const time = state.clock.elapsedTime;

        if (groupRef.current) {
            groupRef.current.rotation.y =
                Math.sin(time * 0.22) * 0.035;
        }

        if (glowRef.current) {
            const baseIntensity = dimmed ? 0.7 : 1.2;

            glowRef.current.intensity =
                baseIntensity +
                Math.sin(time * 1.4) * 0.12;
        }
    });

    return (
        <group position={[0, 0.35, -8]}>

            {/* Outer celestial royal arch */}

            <mesh>
                <torusGeometry
                    args={[3.35, 0.052, 16, 144]}
                />

                <meshStandardMaterial
                    color="#B58A49"
                    metalness={0.95}
                    roughness={0.2}
                    emissive="#8C5A1E"
                    emissiveIntensity={dimmed ? 0.2 : 0.38}
                />
            </mesh>

            {/* Inner celestial ring */}

            <mesh>
                <torusGeometry
                    args={[3.20, 0.014, 8, 144]}
                />

                <meshBasicMaterial
                    color="#F1D69B"
                    transparent
                    opacity={dimmed ? 0.58 : 0.75}
                />
            </mesh>

            {/* Engraved celestial markers */}

            <lineSegments
                geometry={engravingGeometry}
                position={[0, 0, 0.025]}
            >
                <lineBasicMaterial
                    color="#E8C77E"
                    transparent
                    opacity={dimmed ? 0.5 : 0.75}
                />
            </lineSegments>

            {/* Main infinity sculpture */}

            <group
                ref={groupRef}
                position={[0, 0, 0.055]}
            >
                <mesh geometry={infinityGeometry}>
                    <meshStandardMaterial
                        color="#D6AF60"
                        metalness={0.95}
                        roughness={0.19}
                        emissive="#AD7627"
                        emissiveIntensity={
                            dimmed ? 0.42 : 0.75
                        }
                    />
                </mesh>

                {/* Champagne highlight ribbon */}

                <mesh
                    geometry={infinityGeometry}
                    scale={1.009}
                >
                    <meshBasicMaterial
                        color="#FFF0C7"
                        transparent
                        opacity={dimmed ? 0.28 : 0.38}
                        depthWrite={false}
                    />
                </mesh>

                {/* Flowing gold particles */}

                <StardustStream
                    curve={curve}
                    reducedMotion={reducedMotion}
                />
            </group>

            {/* Center glowing light */}

            <mesh position={[0, 0, 0.16]}>
                <sphereGeometry args={[0.09, 20, 20]} />

                <meshBasicMaterial
                    color="#FFF0C7"
                    toneMapped={false}
                />
            </mesh>

            <pointLight
                ref={glowRef}
                position={[0, 0, 0.8]}
                color="#E8BF72"
                intensity={dimmed ? 0.7 : 1.2}
                distance={8}
                decay={2}
            />

        </group>
    );
}

// ======================================================
// MAIN ROYAL INFINITY PALACE
// ======================================================


export function InfinityPalace({
    active = true,
    stage = 'journey',
    reducedMotion = false,
}) {
    const isFinalStage = stage === 'final';

    return (
        <group
            name="forever-infinity-palace"
            visible={active}
        >
            {/* Midnight background */}

            <color
                attach="background"
                args={['#070708']}
            />

            {/* Smooth horizon fog */}

            <fog
                attach="fog"
                args={['#070708', 10, 26]}
            />

            {/* Royal ambient lighting */}

            <ambientLight
                intensity={isFinalStage ? 0.26 : 0.38}
                color="#EAD9B8"
            />

            <directionalLight
                position={[3, 7, 5]}
                intensity={isFinalStage ? 0.68 : 1.0}
                color="#F3D9A7"
            />

            <pointLight
                position={[-4, 2, -7]}
                intensity={isFinalStage ? 0.68 : 1.0}
                color="#B9823F"
                distance={13}
                decay={2}
            />

            <pointLight
                position={[4, 2, -9]}
                intensity={isFinalStage ? 0.55 : 0.8}
                color="#D6B36B"
                distance={12}
                decay={2}
            />

            {/* Main obsidian palace floor */}

            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -1.84, -9]}
            >
                <planeGeometry args={[200, 200]} />

                <meshStandardMaterial
                    color="#09090B"
                    metalness={0.36}
                    roughness={0.48}
                />
            </mesh>

            {/* Circular marble dais */}

            <InfinityDais />

            {/* Four fluted palace columns */}

            <PalaceColumn
                position={[-3.55, 0, -7.2]}
            />

            <PalaceColumn
                position={[3.55, 0, -7.2]}
            />

            <PalaceColumn
                position={[-3.55, 0, -13.3]}
            />

            <PalaceColumn
                position={[3.55, 0, -13.3]}
            />

            {/* Glossy golden pathway */}

            <GoldenPath />

            {/* Main infinity landmark */}

            {active && (
                <GoldenInfinity
                    dimmed={isFinalStage}
                    reducedMotion={reducedMotion}
                />
            )}

            {/* Twinkling starlit sky */}

            {active && (
                <StarField
                    reducedMotion={reducedMotion}
                />
            )}

            {/* Floating atmospheric gold dust */}

            {active && (
                <AtmosphericStardust
                    reducedMotion={reducedMotion}
                />
            )}

        </group>
    );
}


export default InfinityPalace;
