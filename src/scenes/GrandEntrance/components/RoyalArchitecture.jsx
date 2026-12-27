
import { useMemo } from 'react';
import * as THREE from 'three';

const GOLD = {
    color: '#C89D4C',
    metalness: 0.9,
    roughness: 0.28,
};

const GOLD_HIGHLIGHT = {
    color: '#DAB66D',
    metalness: 0.92,
    roughness: 0.24,
};

const DARK_MARBLE = {
    color: '#090A0D',
    metalness: 0.3,
    roughness: 0.42,
};

const SHADOW_MATERIAL = {
    color: '#030405',
    metalness: 0.12,
    roughness: 0.82,
};

function MarbleColumn({ position }) {
    const fluteAngles = useMemo(
        () => Array.from(
            { length: 16 },
            (_, i) => (i / 16) * Math.PI * 2
        ),
        []
    );

    const veins = useMemo(() => {
        const paths = [
            [
                [-0.11, 0.55, 0.218],
                [-0.06, 1.25, 0.239],
                [-0.12, 2.05, 0.235],
                [-0.035, 2.85, 0.239],
                [0.045, 3.78, 0.215],
            ],
            [
                [0.12, 0.65, 0.214],
                [0.06, 1.4, 0.238],
                [0.13, 2.15, 0.23],
                [0.075, 2.9, 0.238],
                [0.14, 3.65, 0.215],
            ],
        ];

        return paths.map((path) => {
            const curve = new THREE.CatmullRomCurve3(
                path.map(
                    ([x, y, z]) => new THREE.Vector3(x, y, z)
                )
            );

            return new THREE.TubeGeometry(
                curve,
                36,
                0.005,
                5,
                false
            );
        });
    }, []);

    return (
        <group position={position} name="fluted-dark-marble-column">

            {/* Stepped gold and black marble base */}
            <mesh
                position={[0, 0.09, 0]}
                castShadow
                receiveShadow
            >
                <boxGeometry args={[0.88, 0.18, 0.88]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            <mesh position={[0, 0.25, 0]} castShadow>
                <boxGeometry args={[0.73, 0.16, 0.73]} />
                <meshStandardMaterial
                    color="#08090B"
                    metalness={0.35}
                    roughness={0.42}
                />
            </mesh>

            <mesh position={[0, 0.36, 0]}>
                <boxGeometry args={[0.63, 0.08, 0.63]} />
                <meshStandardMaterial {...GOLD_HIGHLIGHT} />
            </mesh>

            {/* Deep obsidian marble shaft */}
            <mesh
                position={[0, 2.18, 0]}
                castShadow
                receiveShadow
            >
                <cylinderGeometry args={[0.23, 0.28, 3.55, 48]} />
                <meshStandardMaterial {...DARK_MARBLE} />
            </mesh>

            {/* Subtle vertical architectural fluting */}
            {fluteAngles.map((angle, index) => (
                <mesh
                    key={`flute-${index}`}
                    position={[
                        Math.cos(angle) * 0.225,
                        2.18,
                        Math.sin(angle) * 0.225,
                    ]}
                >
                    <cylinderGeometry args={[0.014, 0.014, 3.35, 8]} />
                    <meshStandardMaterial
                        color="#201F1C"
                        metalness={0.3}
                        roughness={0.48}
                    />
                </mesh>
            ))}

            {/* Restrained gold marble veins */}
            {veins.map((geometry, index) => (
                <mesh key={`vein-${index}`} geometry={geometry}>
                    <meshStandardMaterial
                        color="#96713B"
                        metalness={0.82}
                        roughness={0.32}
                    />
                </mesh>
            ))}

            {/* Lower gold collar */}
            <mesh position={[0, 0.48, 0]}>
                <torusGeometry args={[0.255, 0.035, 12, 48]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            {/* Upper gold collar */}
            <mesh position={[0, 3.97, 0]}>
                <torusGeometry args={[0.235, 0.035, 12, 48]} />
                <meshStandardMaterial {...GOLD_HIGHLIGHT} />
            </mesh>

            {/* Corinthian-inspired capital */}
            <mesh position={[0, 4.08, 0]} castShadow>
                <cylinderGeometry args={[0.29, 0.25, 0.18, 32]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            {/* Dark shadow groove below the capital */}
            <mesh position={[0, 3.87, 0]}>
                <torusGeometry args={[0.238, 0.012, 8, 48]} />
                <meshStandardMaterial {...SHADOW_MATERIAL} />
            </mesh>

            {/* Decorative gold leaves */}
            {Array.from({ length: 8 }, (_, i) => {
                const angle = (i / 8) * Math.PI * 2;

                return (
                    <mesh
                        key={`capital-leaf-${i}`}
                        position={[
                            Math.cos(angle) * 0.25,
                            4.25,
                            Math.sin(angle) * 0.25,
                        ]}
                        rotation={[
                            0,
                            -angle,
                            Math.cos(angle) * -0.35,
                        ]}
                        scale={[0.8, 1.45, 0.65]}
                        castShadow
                    >
                        <sphereGeometry args={[0.105, 12, 12]} />
                        <meshStandardMaterial {...GOLD_HIGHLIGHT} />
                    </mesh>
                );
            })}

            {/* Capital top abacus */}
            <mesh position={[0, 4.47, 0]} castShadow>
                <boxGeometry args={[0.72, 0.18, 0.72]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            <mesh position={[0, 4.59, 0]}>
                <boxGeometry args={[0.79, 0.07, 0.79]} />
                <meshStandardMaterial
                    color="#100D08"
                    metalness={0.48}
                    roughness={0.4}
                />
            </mesh>

        </group>
    );
}


function GoldenArch() {
    return (
        <group name="deep-shadow-golden-arch">

            {/* Dark shadow reveal behind the gold arch */}
            <mesh position={[0, 2.35, -0.075]}>
                <torusGeometry args={[2.29, 0.115, 16, 80, Math.PI]} />
                <meshStandardMaterial
                    color="#030405"
                    metalness={0.12}
                    roughness={0.88}
                />
            </mesh>

            {/* Main outer champagne-gold arch */}
            <mesh
                position={[0, 2.35, 0]}
                castShadow
                receiveShadow
            >
                <torusGeometry args={[2.18, 0.075, 16, 80, Math.PI]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            {/* Inner restrained gold highlight */}
            <mesh position={[0, 2.35, 0.035]}>
                <torusGeometry args={[2.07, 0.022, 12, 80, Math.PI]} />
                <meshStandardMaterial
                    color="#D6B36B"
                    metalness={0.92}
                    roughness={0.26}
                />
            </mesh>

            {/* Inner black molding for architectural depth */}
            <mesh position={[0, 2.35, -0.025]}>
                <torusGeometry args={[2.22, 0.035, 12, 80, Math.PI]} />
                <meshStandardMaterial {...SHADOW_MATERIAL} />
            </mesh>

            {/* Gold decorative keystone */}
            <mesh
                position={[0, 4.48, 0.04]}
                castShadow
            >
                <octahedronGeometry args={[0.19]} />
                <meshStandardMaterial {...GOLD_HIGHLIGHT} />
            </mesh>

        </group>
    );
}


function GalleryBay({ z, scale = 1, index }) {
    return (
        <group
            position={[0, 0, z]}
            scale={scale}
            name={`royal-gallery-bay-${index}`}
        >
            <MarbleColumn position={[-2.18, 0, 0]} />
            <MarbleColumn position={[2.18, 0, 0]} />

            <GoldenArch />
        </group>
    );
}


function CofferedCeilingPanel({ z, scale = 1 }) {
    return (
        <group
            position={[0, 4.65, z]}
            scale={scale}
            name="dark-gold-coffered-ceiling"
        >
            {/* Deep black recessed ceiling panel */}
            <mesh
                receiveShadow
                position={[0, 0, 0]}
            >
                <boxGeometry args={[3.85, 0.055, 1.5]} />
                <meshStandardMaterial
                    color="#070809"
                    metalness={0.18}
                    roughness={0.75}
                />
            </mesh>

            {/* Gold perimeter trim */}
            <mesh position={[0, -0.005, -0.73]}>
                <boxGeometry args={[3.9, 0.07, 0.045]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            <mesh position={[0, -0.005, 0.73]}>
                <boxGeometry args={[3.9, 0.07, 0.045]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            <mesh position={[-1.91, -0.005, 0]}>
                <boxGeometry args={[0.045, 0.07, 1.48]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            <mesh position={[1.91, -0.005, 0]}>
                <boxGeometry args={[0.045, 0.07, 1.48]} />
                <meshStandardMaterial {...GOLD} />
            </mesh>

            {/* Dark central recess */}
            <mesh position={[0, -0.038, 0]}>
                <octahedronGeometry args={[0.16]} />
                <meshStandardMaterial
                    color="#17120A"
                    metalness={0.72}
                    roughness={0.3}
                />
            </mesh>

            {/* Small gold central ornament */}
            <mesh position={[0, -0.075, 0]}>
                <octahedronGeometry args={[0.075]} />
                <meshStandardMaterial {...GOLD_HIGHLIGHT} />
            </mesh>
        </group>
    );
}


export function RoyalArchitecture() {
    return (
        <group name="royal-marble-palace-architecture">

            {/* Grand entrance gallery */}
            <GalleryBay z={0.15} scale={1} index={0} />

            {/* Receding dark architectural perspective */}
            <GalleryBay z={-2.25} scale={0.91} index={1} />
            <GalleryBay z={-4.5} scale={0.82} index={2} />
            <GalleryBay z={-6.65} scale={0.73} index={3} />

            {/* Deep dark coffered ceiling */}
            <CofferedCeilingPanel z={-1.05} scale={1} />
            <CofferedCeilingPanel z={-3.4} scale={0.9} />
            <CofferedCeilingPanel z={-5.65} scale={0.8} />

            {/* Localized warm architectural light pools */}
            <pointLight
                position={[-1.5, 3.15, -1.7]}
                color="#C99A55"
                intensity={0.75}
                distance={4.2}
                decay={2}
            />

            <pointLight
                position={[1.5, 3.15, -1.7]}
                color="#B98A49"
                intensity={0.65}
                distance={3.8}
                decay={2}
            />

            <pointLight
                position={[-1.15, 3.0, -4.2]}
                color="#C99A55"
                intensity={0.65}
                distance={3.6}
                decay={2}
            />

            <pointLight
                position={[1.15, 3.0, -4.2]}
                color="#B98A49"
                intensity={0.55}
                distance={3.4}
                decay={2}
            />

            <pointLight
                position={[0, 2.85, -6.2]}
                color="#D4AB68"
                intensity={0.55}
                distance={3.2}
                decay={2}
            />

        </group>
    );
}

export default RoyalArchitecture;
