
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

const GOLD = '#C89D4C';
const CANDLE_COLOR = '#FFF3D1';
const WARM_GLOW = '#FFE2A8';

// ======================================================
// SHARED MATERIALS
// ======================================================

const GOLD_MATERIAL = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.92,
    roughness: 0.23,
});

const COLLAR_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#A77A39',
    metalness: 0.9,
    roughness: 0.25,
});

const CANDLE_MATERIAL = new THREE.MeshStandardMaterial({
    color: CANDLE_COLOR,
    roughness: 0.83,
});

const WICK_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#30251B',
    roughness: 0.9,
});

const FLAME_MATERIAL = new THREE.MeshStandardMaterial({
    color: WARM_GLOW,
    emissive: WARM_GLOW,
    emissiveIntensity: 1.8,
    roughness: 0.3,
});

// Transparent glass optimized for exterior viewing
const GLASS_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#FFF8E8',
    transparent: true,
    opacity: 0.16,
    roughness: 0.2,
    metalness: 0.05,
    side: THREE.FrontSide,
    depthWrite: false,
});

// ======================================================
// SHARED LOW-POLY GEOMETRIES
// ======================================================

// Keep solid candle details visually smooth
const STAND_GEOMETRY = new THREE.CylinderGeometry(
    1, 1, 1, 16
);

const COLLAR_GEOMETRY = new THREE.CylinderGeometry(
    1, 1, 1, 16
);

const CANDLE_GEOMETRY = new THREE.CylinderGeometry(
    1, 1, 1, 16
);

const WICK_GEOMETRY = new THREE.CylinderGeometry(
    1, 1, 1, 6
);

// Lower polygon count for repeated flames
const FLAME_GEOMETRY = new THREE.SphereGeometry(
    0.045, 8, 8
);

// Reduced glass segments
const GLASS_GEOMETRY = new THREE.CylinderGeometry(
    1, 1, 1, 16, 1, true
);

// Reduced gold trim segments
const TRIM_GEOMETRY = new THREE.TorusGeometry(
    1, 0.06, 5, 16
);

// ======================================================
// CANDLE CONFIGURATION
// ======================================================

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

// Eight candle clusters
const CLUSTER_POSITIONS = [
    [-1.48, 0, 0.05],
    [1.48, 0, 0.05],

    [-1.48, 0, -2.15],
    [1.48, 0, -2.15],

    [-1.48, 0, -4.35],
    [1.48, 0, -4.35],

    [-1.48, 0, -6.15],
    [1.48, 0, -6.15],
];

// ======================================================
// GENERATE ALL CANDLE TRANSFORMS ONCE
// ======================================================

function createCandleInstances() {
    const instances = {
        stands: [],
        collars: [],
        candles: [],
        wicks: [],
        flames: [],
        glasses: [],
        trims: [],
    };

    CLUSTER_POSITIONS.forEach((clusterPosition) => {
        CLUSTER_CANDLES.forEach((candle) => {
            const x = clusterPosition[0] + candle.position[0];
            const y = clusterPosition[1] + candle.position[1];
            const z = clusterPosition[2] + candle.position[2];

            const radius = candle.radius;
            const height = candle.height;

            const baseY = y + 0.09;
            const candleHeight = height * 0.56;
            const candleRadius = radius * 0.64;
            const candleTop = baseY + candleHeight;

            // Gold bottom stand
            instances.stands.push({
                position: [x, y + 0.035, z],
                scale: [radius + 0.04, 0.07, radius + 0.04],
            });

            // Decorative base collar
            instances.collars.push({
                position: [x, y + 0.08, z],
                scale: [
                    radius + 0.018,
                    0.025,
                    radius + 0.018,
                ],
            });

            // Ivory pillar candle
            instances.candles.push({
                position: [
                    x,
                    baseY + candleHeight / 2,
                    z,
                ],
                scale: [
                    candleRadius,
                    candleHeight,
                    candleRadius,
                ],
            });

            // Wick
            instances.wicks.push({
                position: [
                    x,
                    candleTop + 0.018,
                    z,
                ],
                scale: [0.006, 0.045, 0.006],
            });

            // Warm glowing flame
            instances.flames.push({
                position: [
                    x,
                    candleTop + 0.085,
                    z,
                ],
                scale: [0.72, 1.35, 0.72],
            });

            // Glass sleeve
            instances.glasses.push({
                position: [
                    x,
                    y + 0.09 + height / 2,
                    z,
                ],
                scale: [radius, height, radius],
            });

            // Gold glass-top and glass-bottom trims
            instances.trims.push(
                {
                    position: [x, baseY + height, z],
                    scale: [radius, 1, radius],
                    rotation: [Math.PI / 2, 0, 0],
                },
                {
                    position: [x, baseY, z],
                    scale: [radius, 1, radius],
                    rotation: [Math.PI / 2, 0, 0],
                }
            );
        });
    });

    return instances;
}

const CANDLE_INSTANCES = createCandleInstances();

// ======================================================
// APPLY INSTANCE TRANSFORMS
// ======================================================

function applyInstanceTransforms(ref, transforms, dummy) {
    const mesh = ref.current;

    if (!mesh) return;

    transforms.forEach((item, index) => {
        dummy.position.set(...item.position);

        dummy.rotation.set(
            ...(item.rotation ?? [0, 0, 0])
        );

        dummy.scale.set(...item.scale);

        dummy.updateMatrix();

        mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
}

// ======================================================
// INSTANCED CANDLE DETAILS
// ======================================================

function InstancedCandleDetails() {
    const standRef = useRef(null);
    const collarRef = useRef(null);
    const candleRef = useRef(null);
    const wickRef = useRef(null);
    const flameRef = useRef(null);
    const glassRef = useRef(null);
    const trimRef = useRef(null);

    useLayoutEffect(() => {
        const dummy = new THREE.Object3D();

        applyInstanceTransforms(
            standRef,
            CANDLE_INSTANCES.stands,
            dummy
        );

        applyInstanceTransforms(
            collarRef,
            CANDLE_INSTANCES.collars,
            dummy
        );

        applyInstanceTransforms(
            candleRef,
            CANDLE_INSTANCES.candles,
            dummy
        );

        applyInstanceTransforms(
            wickRef,
            CANDLE_INSTANCES.wicks,
            dummy
        );

        applyInstanceTransforms(
            flameRef,
            CANDLE_INSTANCES.flames,
            dummy
        );

        applyInstanceTransforms(
            glassRef,
            CANDLE_INSTANCES.glasses,
            dummy
        );

        applyInstanceTransforms(
            trimRef,
            CANDLE_INSTANCES.trims,
            dummy
        );
    }, []);

    return (
        <group dispose={null}>

            {/* 24 gold candle stands */}

            <instancedMesh
                ref={standRef}
                args={[
                    STAND_GEOMETRY,
                    GOLD_MATERIAL,
                    CANDLE_INSTANCES.stands.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* 24 decorative collars */}

            <instancedMesh
                ref={collarRef}
                args={[
                    COLLAR_GEOMETRY,
                    COLLAR_MATERIAL,
                    CANDLE_INSTANCES.collars.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* 24 ivory candles */}

            <instancedMesh
                ref={candleRef}
                args={[
                    CANDLE_GEOMETRY,
                    CANDLE_MATERIAL,
                    CANDLE_INSTANCES.candles.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* 24 wicks */}

            <instancedMesh
                ref={wickRef}
                args={[
                    WICK_GEOMETRY,
                    WICK_MATERIAL,
                    CANDLE_INSTANCES.wicks.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* 24 emissive flames */}

            <instancedMesh
                ref={flameRef}
                args={[
                    FLAME_GEOMETRY,
                    FLAME_MATERIAL,
                    CANDLE_INSTANCES.flames.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* 24 lightweight glass sleeves */}

            <instancedMesh
                ref={glassRef}
                args={[
                    GLASS_GEOMETRY,
                    GLASS_MATERIAL,
                    CANDLE_INSTANCES.glasses.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* 48 gold glass trims */}

            <instancedMesh
                ref={trimRef}
                args={[
                    TRIM_GEOMETRY,
                    GOLD_MATERIAL,
                    CANDLE_INSTANCES.trims.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

        </group>
    );
}

// ======================================================
// MAIN CANDLE ENVIRONMENT
// ======================================================

export function RoyalHurricaneCandles() {
    return (
        <group
            name="royal-hurricane-candle-clusters"
            dispose={null}
        >
            <InstancedCandleDetails />
        </group>
    );
}

export default RoyalHurricaneCandles;
