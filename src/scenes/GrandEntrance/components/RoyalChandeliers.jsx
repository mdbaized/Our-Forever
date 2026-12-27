
const GOLD = '#C89D4C';
const WARM_GOLD = '#FFE2A8';

function CrystalDrop({ position, scale = 1 }) {
    return (
        <group position={position} scale={scale}>
            <mesh position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.009, 0.009, 0.18, 8]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            <mesh position={[0, -0.055, 0]}>
                <octahedronGeometry args={[0.09, 0]} />
                <meshPhysicalMaterial
                    color="#FFF8E9"
                    roughness={0.08}
                    metalness={0.05}
                    transmission={0.92}
                    thickness={0.65}
                    ior={1.46}
                    clearcoat={1}
                    clearcoatRoughness={0.05}
                />
            </mesh>

            <mesh position={[0, -0.17, 0]}>
                <sphereGeometry args={[0.025, 12, 12]} />
                <meshPhysicalMaterial
                    color={WARM_GOLD}
                    roughness={0.1}
                    transmission={0.75}
                    thickness={0.3}
                />
            </mesh>
        </group>
    );
}

function CandleBulb({ position }) {
    return (
        <group position={position}>
            {/* Gold candle holder */}
            <mesh position={[0, -0.08, 0]}>
                <cylinderGeometry args={[0.075, 0.09, 0.16, 16]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.92}
                    roughness={0.23}
                />
            </mesh>

            {/* Warm champagne bulb */}
            <mesh position={[0, 0.09, 0]}>
                <sphereGeometry args={[0.095, 20, 20]} />
                <meshStandardMaterial
                    color={WARM_GOLD}
                    emissive={WARM_GOLD}
                    emissiveIntensity={0.55}
                    roughness={0.25}
                />
            </mesh>

            <mesh position={[0, 0.19, 0]}>
                <sphereGeometry args={[0.025, 12, 12]} />
                <meshBasicMaterial color="#FFF0C9" />
            </mesh>
        </group>
    );
}

function CrystalChandelier({ position, scale = 1 }) {
    const crystalMaterial = (
        <meshPhysicalMaterial
            color="#FFF7E8"
            roughness={0.08}
            metalness={0.05}
            transmission={0.94}
            thickness={0.7}
            ior={1.48}
            clearcoat={1}
        />
    );

    return (
        <group position={position} scale={scale}>

            {/* Ceiling suspension */}
            <mesh position={[0, 0.76, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.42, 12]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Upper crown */}
            <mesh position={[0, 0.51, 0]}>
                <sphereGeometry args={[0.15, 20, 16]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Main central stem */}
            <mesh position={[0, 0.22, 0]}>
                <cylinderGeometry args={[0.055, 0.09, 0.55, 16]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.22}
                />
            </mesh>

            {/* Upper decorative tier */}
            <mesh
                position={[0, 0.06, 0]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[0.47, 0.035, 12, 64]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Main lower ring */}
            <mesh
                position={[0, -0.28, 0]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[0.78, 0.045, 12, 80]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Lower crystal tier */}
            <mesh
                position={[0, -0.65, 0]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[0.43, 0.027, 10, 64]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Eight curved-style radial arms and candle bulbs */}
            {Array.from({ length: 8 }).map((_, index) => {
                const angle = (index / 8) * Math.PI * 2;
                const x = Math.cos(angle);
                const z = Math.sin(angle);

                return (
                    <group key={index} rotation={[0, -angle, 0]}>
                        <mesh position={[0.59, 0.02, 0]}>
                            <cylinderGeometry args={[0.025, 0.035, 0.56, 12]} />
                            <meshStandardMaterial
                                color={GOLD}
                                metalness={0.95}
                                roughness={0.2}
                            />
                        </mesh>

                        <CandleBulb position={[0.78, 0.08, 0]} />

                        <mesh position={[0.78, -0.18, 0]}>
                            <sphereGeometry args={[0.055, 12, 12]} />
                            <meshStandardMaterial
                                color={GOLD}
                                metalness={0.95}
                                roughness={0.2}
                            />
                        </mesh>

                        <CrystalDrop
                            position={[0.59, -0.32, 0]}
                            scale={0.85}
                        />
                    </group>
                );
            })}

            {/* Crystal strands between tiers */}
            {Array.from({ length: 16 }).map((_, index) => {
                const angle = (index / 16) * Math.PI * 2;
                const radius = index % 2 === 0 ? 0.7 : 0.58;

                return (
                    <group
                        key={`strand-${index}`}
                        position={[
                            Math.cos(angle) * radius,
                            -0.32,
                            Math.sin(angle) * radius
                        ]}
                    >
                        <mesh position={[0, -0.12, 0]}>
                            <cylinderGeometry args={[0.009, 0.009, 0.24, 6]} />
                            <meshStandardMaterial
                                color={GOLD}
                                metalness={0.85}
                                roughness={0.25}
                            />
                        </mesh>

                        <CrystalDrop
                            position={[0, -0.28, 0]}
                            scale={0.58}
                        />
                    </group>
                );
            })}

            {/* Long central crystal pendant */}
            <CrystalDrop
                position={[0, -0.86, 0]}
                scale={1.65}
            />

            {/* Soft warm illumination */}
            <pointLight
                position={[0, 0.05, 0]}
                color={WARM_GOLD}
                intensity={0.65}
                distance={5}
                decay={2}
            />

            <pointLight
                position={[0, -0.5, 0]}
                color="#D9A85E"
                intensity={0.3}
                distance={3}
                decay={2}
            />
        </group>
    );
}

export function RoyalChandeliers() {
    return (
        <group name="royal-crystal-chandeliers">

            {/* Main chandelier: raised and reduced by approximately 20% */}
            <CrystalChandelier
                position={[0, 3.95, -0.65]}
                scale={0.8}
            />

            {/* Middle chandelier */}
            <CrystalChandelier
                position={[0, 3.78, -3.45]}
                scale={0.55}
            />

            {/* Distant chandelier */}
            <CrystalChandelier
                position={[0, 3.58, -5.65]}
                scale={0.42}
            />

        </group>
    );
}

export default RoyalChandeliers;
