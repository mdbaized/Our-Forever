
import { Float, Sparkles } from '@react-three/drei';

const GOLD = '#d6b36f';
const LIGHT_GOLD = '#f0d69c';
const DARK = '#080808';

// Royal decorative column
function RoyalColumn({ position }) {
    return (
        <group position={position}>
            <mesh>
                <cylinderGeometry args={[0.13, 0.18, 4.2, 20]} />
                <meshStandardMaterial
                    color="#18130d"
                    metalness={0.8}
                    roughness={0.25}
                />
            </mesh>

            <mesh position={[0, 1.65, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 0.09, 20]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            <mesh position={[0, -1.65, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 0.09, 20]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            <mesh position={[0, -2.12, 0]}>
                <cylinderGeometry args={[0.32, 0.38, 0.18, 20]} />
                <meshStandardMaterial
                    color="#a78348"
                    metalness={0.85}
                    roughness={0.25}
                />
            </mesh>

            <mesh position={[0, 2.12, 0]}>
                <cylinderGeometry args={[0.38, 0.22, 0.18, 20]} />
                <meshStandardMaterial
                    color="#a78348"
                    metalness={0.85}
                    roughness={0.25}
                />
            </mesh>
        </group>
    );
}

// Decorative floating letter frame
function LetterFrame() {
    return (
        <group>
            {/* Outer golden frame */}
            <mesh castShadow={false} receiveShadow={false}>
                <boxGeometry args={[3.45, 3.95, 0.14]} />
                <meshStandardMaterial
                    color="#9d773e"
                    metalness={0.95}
                    roughness={0.2}
                />
            </mesh>

            {/* Inner dark surface */}
            <mesh position={[0, 0, 0.105]}>
                <boxGeometry args={[3.31, 3.81, 0.07]} />
                <meshStandardMaterial
                    color="#100e0b"
                    metalness={0.55}
                    roughness={0.3}
                />
            </mesh>

            {/* Top gold ornament */}
            <mesh position={[0, 1.78, 0.16]}>
                <boxGeometry args={[2.95, 0.018, 0.025]} />
                <meshStandardMaterial
                    color={LIGHT_GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Bottom gold ornament */}
            <mesh position={[0, -1.78, 0.16]}>
                <boxGeometry args={[2.95, 0.018, 0.025]} />
                <meshStandardMaterial
                    color={LIGHT_GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Left gold ornament */}
            <mesh position={[-1.55, 0, 0.16]}>
                <boxGeometry args={[0.018, 3.45, 0.025]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Right gold ornament */}
            <mesh position={[1.55, 0, 0.16]}>
                <boxGeometry args={[0.018, 3.45, 0.025]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Central golden jewel */}
            <mesh position={[0, 0.25, 0.22]}>
                <icosahedronGeometry args={[0.42, 1]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.15}
                    emissive="#4d3210"
                    emissiveIntensity={0.35}
                />
            </mesh>

            {/* Jewel orbit */}
            <mesh
                position={[0, 0.25, 0.22]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[0.62, 0.012, 8, 64]} />
                <meshStandardMaterial
                    color={LIGHT_GOLD}
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Small decorative jewels */}
            <mesh position={[-1.4, 1.6, 0.2]}>
                <octahedronGeometry args={[0.055]} />
                <meshStandardMaterial color={LIGHT_GOLD} />
            </mesh>

            <mesh position={[1.4, 1.6, 0.2]}>
                <octahedronGeometry args={[0.055]} />
                <meshStandardMaterial color={LIGHT_GOLD} />
            </mesh>

            <mesh position={[-1.4, -1.6, 0.2]}>
                <octahedronGeometry args={[0.055]} />
                <meshStandardMaterial color={LIGHT_GOLD} />
            </mesh>

            <mesh position={[1.4, -1.6, 0.2]}>
                <octahedronGeometry args={[0.055]} />
                <meshStandardMaterial color={LIGHT_GOLD} />
            </mesh>
        </group>
    );
}

// Floating letter
function FloatingLetter() {
    return (
        <Float
            speed={1}
            floatIntensity={0.12}
            rotationIntensity={0.025}
        >
            <group position={[0, 0.15, 0.2]}>
                <LetterFrame />
            </group>
        </Float>
    );
}

// Main Chapter III environment
export function SpecialMessageScene() {
    return (
        <group>
            {/* Lighting */}
            <ambientLight intensity={0.55} />

            <directionalLight
                position={[0, 5, 5]}
                intensity={1.1}
            />

            <pointLight
                position={[0, 2.5, 3]}
                color="#e6c17b"
                intensity={1.8}
                distance={12}
            />

            <pointLight
                position={[-4, 2, -2]}
                color="#b58a49"
                intensity={1.2}
                distance={10}
            />

            <pointLight
                position={[4, 2, -2]}
                color="#b58a49"
                intensity={1.2}
                distance={10}
            />

            {/* Dark marble floor */}
            <mesh
                position={[0, -2.2, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <circleGeometry args={[11, 64]} />
                <meshStandardMaterial
                    color={DARK}
                    metalness={0.8}
                    roughness={0.24}
                />
            </mesh>

            {/* Golden floor rings */}
            {[2.4, 3.1, 4.0].map((radius) => (
                <mesh
                    key={radius}
                    position={[0, -2.175, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                >
                    <torusGeometry args={[radius, 0.018, 8, 80]} />
                    <meshStandardMaterial
                        color={GOLD}
                        metalness={0.95}
                        roughness={0.2}
                    />
                </mesh>
            ))}

            {/* Central platform */}
            <mesh position={[0, -2.04, 0]}>
                <cylinderGeometry args={[1.95, 2.1, 0.22, 48]} />
                <meshStandardMaterial
                    color="#17120c"
                    metalness={0.9}
                    roughness={0.22}
                />
            </mesh>

            <mesh position={[0, -1.915, 0]}>
                <cylinderGeometry args={[1.83, 1.83, 0.035, 48]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.18}
                />
            </mesh>

            {/* Dark palace back wall */}
            <mesh position={[0, 0.8, -3.4]}>
                <boxGeometry args={[13, 8, 0.25]} />
                <meshStandardMaterial
                    color="#080706"
                    metalness={0.6}
                    roughness={0.38}
                />
            </mesh>

            {/* Royal golden arches */}
            <mesh position={[0, -0.15, -3.15]}>
                <torusGeometry args={[3.45, 0.065, 10, 64, Math.PI]} />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.95}
                    roughness={0.18}
                />
            </mesh>

            <mesh position={[0, -0.15, -3.05]}>
                <torusGeometry args={[3.7, 0.018, 8, 64, Math.PI]} />
                <meshStandardMaterial
                    color={LIGHT_GOLD}
                    metalness={0.95}
                    roughness={0.18}
                />
            </mesh>

            {/* Side columns */}
            <RoyalColumn position={[-3.45, -0.1, -3.1]} />
            <RoyalColumn position={[3.45, -0.1, -3.1]} />

            {/* Decorative floating letter - NO 3D TEXT */}
            <FloatingLetter />

            {/* Golden atmospheric particles */}
            <Sparkles
                count={45}
                scale={[9, 5.5, 5]}
                size={1.6}
                speed={0.25}
                opacity={0.7}
                color={GOLD}
            />
        </group>
    );
}

export default SpecialMessageScene;
