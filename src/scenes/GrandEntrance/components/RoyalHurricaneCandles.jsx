
import * as THREE from 'three';

const GOLD = '#C89D4C';
const CANDLE_COLOR = '#FFF3D1';
const WARM_GLOW = '#FFE2A8';

function GoldTrimRing({ radius, y, tube = 0.009 }) {
    return (
        <mesh
            position={[0, y, 0]}
            rotation={[Math.PI / 2, 0, 0]}
        >
            <torusGeometry args={[radius, tube, 8, 32]} />
            <meshStandardMaterial
                color={GOLD}
                metalness={0.95}
                roughness={0.22}
            />
        </mesh>
    );
}

function HurricaneGlass({ height, radius }) {
    const baseY = 0.09;

    return (
        <group>
            {/* Translucent cylindrical glass sleeve */}
            <mesh position={[0, baseY + height / 2, 0]}>
                <cylinderGeometry
                    args={[radius, radius, height, 32, 1, true]}
                />
                <meshPhysicalMaterial
                    color="#FFF8E8"
                    transparent
                    opacity={0.22}
                    roughness={0.1}
                    metalness={0}
                    transmission={0.15}
                    thickness={0.12}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    clearcoat={0.8}
                    clearcoatRoughness={0.08}
                />
            </mesh>

            {/* Gold trim attached to the glass top */}
            <GoldTrimRing
                radius={radius}
                y={baseY + height}
                tube={0.009}
            />

            {/* Gold trim attached to the glass bottom */}
            <GoldTrimRing
                radius={radius}
                y={baseY}
                tube={0.009}
            />
        </group>
    );
}

function PillarCandle({ height, radius }) {
    const baseY = 0.09;
    const candleHeight = height * 0.56;
    const candleTop = baseY + candleHeight;

    return (
        <group>
            {/* Ivory white pillar candle */}
            <mesh
                position={[0, baseY + candleHeight / 2, 0]}
                castShadow
            >
                <cylinderGeometry
                    args={[radius, radius, candleHeight, 24]}
                />
                <meshStandardMaterial
                    color={CANDLE_COLOR}
                    roughness={0.83}
                />
            </mesh>

            {/* Small dark wick */}
            <mesh position={[0, candleTop + 0.018, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.045, 8]} />
                <meshStandardMaterial color="#30251B" />
            </mesh>

            {/* Warm candle flame */}
            <mesh
                position={[0, candleTop + 0.085, 0]}
                scale={[0.72, 1.35, 0.72]}
            >
                <sphereGeometry args={[0.045, 12, 12]} />
                <meshBasicMaterial
                    color={WARM_GLOW}
                />
            </mesh>
        </group>
    );
}

function HurricaneCandle({ position, height, radius }) {
    return (
        <group position={position}>
            {/* Small gold bottom stand */}
            <mesh position={[0, 0.035, 0]}>
                <cylinderGeometry
                    args={[radius + 0.035, radius + 0.045, 0.07, 24]}
                />
                <meshStandardMaterial
                    color={GOLD}
                    metalness={0.92}
                    roughness={0.23}
                />
            </mesh>

            {/* Decorative base collar */}
            <mesh position={[0, 0.08, 0]}>
                <cylinderGeometry
                    args={[radius + 0.015, radius + 0.02, 0.025, 24]}
                />
                <meshStandardMaterial
                    color="#A77A39"
                    metalness={0.9}
                    roughness={0.25}
                />
            </mesh>

            {/* Candle inside the glass sleeve */}
            <PillarCandle
                height={height}
                radius={radius * 0.64}
            />

            {/* Glass cylinder and its attached gold trims */}
            <HurricaneGlass
                height={height}
                radius={radius}
            />
        </group>
    );
}

function CandleCluster({ position, candles }) {
    return (
        <group position={position}>
            {candles.map((candle, index) => (
                <HurricaneCandle
                    key={index}
                    position={candle.position}
                    height={candle.height}
                    radius={candle.radius}
                />
            ))}

            {/* One soft light per cluster, not per candle */}
            <pointLight
                position={[0, 0.65, 0]}
                color={WARM_GLOW}
                intensity={0.32}
                distance={2.4}
                decay={2}
            />
        </group>
    );
}

const CLUSTER_CANDLES = [
    {
        position: [-0.2, 0, 0],
        height: 0.67,
        radius: 0.145,
    },
    {
        position: [0.14, 0, -0.12],
        height: 0.88,
        radius: 0.17,
    },
    {
        position: [0.22, 0, 0.17],
        height: 0.56,
        radius: 0.125,
    },
];

export function RoyalHurricaneCandles() {
    const clusterPositions = [
        [-1.48, 0, 0.05],
        [1.48, 0, 0.05],

        [-1.48, 0, -2.15],
        [1.48, 0, -2.15],

        [-1.48, 0, -4.35],
        [1.48, 0, -4.35],

        [-1.48, 0, -6.15],
        [1.48, 0, -6.15],
    ];

    return (
        <group name="royal-hurricane-candle-clusters">
            {clusterPositions.map((position, index) => (
                <CandleCluster
                    key={index}
                    position={position}
                    candles={CLUSTER_CANDLES}
                />
            ))}
        </group>
    );
}

export default RoyalHurricaneCandles;
