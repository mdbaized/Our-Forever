
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

// ======================================================
// MATERIALS
// ======================================================

const GOLD_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#C89D4C',
    metalness: 0.9,
    roughness: 0.28,
});

const GOLD_HIGHLIGHT_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#DAB66D',
    metalness: 0.92,
    roughness: 0.24,
});

const DARK_MARBLE_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#090A0D',
    metalness: 0.3,
    roughness: 0.42,
});

const SHADOW_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#030405',
    metalness: 0.12,
    roughness: 0.82,
});

const FLUTE_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#201F1C',
    metalness: 0.3,
    roughness: 0.48,
});

const VEIN_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#96713B',
    metalness: 0.82,
    roughness: 0.32,
});

const CEILING_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#070809',
    metalness: 0.18,
    roughness: 0.75,
});

const RECESS_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#17120A',
    metalness: 0.72,
    roughness: 0.3,
});

// ======================================================
// SHARED GEOMETRIES - OPTIMIZED POLYGON COUNTS
// ======================================================

// Marble column bases

const BASE_GOLD_GEOMETRY = new THREE.BoxGeometry(
    0.88, 0.18, 0.88
);

const BASE_MARBLE_GEOMETRY = new THREE.BoxGeometry(
    0.73, 0.16, 0.73
);

const BASE_HIGHLIGHT_GEOMETRY = new THREE.BoxGeometry(
    0.63, 0.08, 0.63
);

// Main column shaft

const COLUMN_SHAFT_GEOMETRY = new THREE.CylinderGeometry(
    0.23, 0.28, 3.55, 16
);

// Existing 16 decorative flutes are preserved

const FLUTE_GEOMETRY = new THREE.CylinderGeometry(
    0.014, 0.014, 3.35, 6
);

// Reduced collar geometry

const LOWER_COLLAR_GEOMETRY = new THREE.TorusGeometry(
    0.255, 0.035, 6, 16
);

const UPPER_COLLAR_GEOMETRY = new THREE.TorusGeometry(
    0.235, 0.035, 6, 16
);

// Column capitals

const CAPITAL_GEOMETRY = new THREE.CylinderGeometry(
    0.29, 0.25, 0.18, 12
);

const SHADOW_GROOVE_GEOMETRY = new THREE.TorusGeometry(
    0.238, 0.012, 5, 16
);

const CAPITAL_LEAF_GEOMETRY = new THREE.SphereGeometry(
    0.105, 8, 8
);

const CAPITAL_ABACUS_GEOMETRY = new THREE.BoxGeometry(
    0.72, 0.18, 0.72
);

const CAPITAL_TOP_GEOMETRY = new THREE.BoxGeometry(
    0.79, 0.07, 0.79
);

// ======================================================
// GOLDEN ARCHES
// ======================================================

const ARCH_SHADOW_GEOMETRY = new THREE.TorusGeometry(
    2.29, 0.115, 6, 32, Math.PI
);

const ARCH_OUTER_GEOMETRY = new THREE.TorusGeometry(
    2.18, 0.075, 6, 32, Math.PI
);

const ARCH_INNER_GEOMETRY = new THREE.TorusGeometry(
    2.07, 0.022, 5, 32, Math.PI
);

const ARCH_MOLDING_GEOMETRY = new THREE.TorusGeometry(
    2.22, 0.035, 5, 32, Math.PI
);

const ARCH_KEYSTONE_GEOMETRY = new THREE.OctahedronGeometry(
    0.19, 0
);

// ======================================================
// CEILING GEOMETRIES
// ======================================================

const CEILING_PANEL_GEOMETRY = new THREE.BoxGeometry(
    3.85, 0.055, 1.5
);

const CEILING_LONG_TRIM_GEOMETRY = new THREE.BoxGeometry(
    3.9, 0.07, 0.045
);

const CEILING_SIDE_TRIM_GEOMETRY = new THREE.BoxGeometry(
    0.045, 0.07, 1.48
);

const CEILING_RECESS_GEOMETRY = new THREE.OctahedronGeometry(
    0.16, 0
);

const CEILING_ORNAMENT_GEOMETRY = new THREE.OctahedronGeometry(
    0.075, 0
);

// ======================================================
// ARCHITECTURE CONFIGURATION
// ======================================================

const GALLERY_BAYS = [
    { z: 0.15, scale: 1 },
    { z: -2.25, scale: 0.91 },
    { z: -4.5, scale: 0.82 },
    { z: -6.65, scale: 0.73 },
];

const COLUMN_SIDES = [-1, 1];

const COLUMN_X = 2.18;

const FLUTE_COUNT = 16;

const CEILING_PANELS = [
    { z: -1.05, scale: 1 },
    { z: -3.4, scale: 0.9 },
    { z: -5.65, scale: 0.8 },
];

// ======================================================
// TRANSFORM HELPERS
// ======================================================

function createTransform(
    position,
    scale = 1,
    rotation = [0, 0, 0]
) {
    return {
        position,
        scale: Array.isArray(scale)
            ? scale
            : [scale, scale, scale],
        rotation,
    };
}

function createColumnTransforms(y, geometryScale = true) {
    const transforms = [];

    GALLERY_BAYS.forEach(({ z, scale }) => {
        COLUMN_SIDES.forEach((side) => {
            const s = geometryScale ? scale : 1;

            transforms.push(
                createTransform(
                    [
                        side * COLUMN_X * scale,
                        y * scale,
                        z,
                    ],
                    s
                )
            );
        });
    });

    return transforms;
}

// ======================================================
// COLUMN BATCHES
// ======================================================

const COLUMN_BASES = createColumnTransforms(0.09);
const COLUMN_MARBLE_BASES = createColumnTransforms(0.25);
const COLUMN_HIGHLIGHTS = createColumnTransforms(0.36);
const COLUMN_SHAFTS = createColumnTransforms(2.18);
const COLUMN_LOWER_COLLARS = createColumnTransforms(0.48);
const COLUMN_UPPER_COLLARS = createColumnTransforms(3.97);
const COLUMN_CAPITALS = createColumnTransforms(4.08);
const COLUMN_GROOVES = createColumnTransforms(3.87);
const COLUMN_ABACUSES = createColumnTransforms(4.47);
const COLUMN_TOPS = createColumnTransforms(4.59);

// ======================================================
// MARBLE FLUTING - 128 INSTANCES
// ======================================================

function createFluteTransforms() {
    const transforms = [];

    GALLERY_BAYS.forEach(({ z, scale }) => {
        COLUMN_SIDES.forEach((side) => {
            for (let i = 0; i < FLUTE_COUNT; i++) {
                const angle =
                    (i / FLUTE_COUNT) * Math.PI * 2;

                transforms.push(
                    createTransform(
                        [
                            side * COLUMN_X * scale +
                            Math.cos(angle) * 0.225 * scale,

                            2.18 * scale,

                            z +
                            Math.sin(angle) * 0.225 * scale,
                        ],
                        scale
                    )
                );
            }
        });
    });

    return transforms;
}

const FLUTE_TRANSFORMS = createFluteTransforms();

// ======================================================
// MARBLE VEINS - SHARED LOW-POLY GEOMETRY
// ======================================================

function createVeinGeometry(path) {
    const curve = new THREE.CatmullRomCurve3(
        path.map(
            ([x, y, z]) => new THREE.Vector3(x, y, z)
        )
    );

    return new THREE.TubeGeometry(
        curve,
        16,
        0.005,
        3,
        false
    );
}

const VEIN_A_GEOMETRY = createVeinGeometry([
    [-0.11, 0.55, 0.218],
    [-0.06, 1.25, 0.239],
    [-0.12, 2.05, 0.235],
    [-0.035, 2.85, 0.239],
    [0.045, 3.78, 0.215],
]);

const VEIN_B_GEOMETRY = createVeinGeometry([
    [0.12, 0.65, 0.214],
    [0.06, 1.4, 0.238],
    [0.13, 2.15, 0.23],
    [0.075, 2.9, 0.238],
    [0.14, 3.65, 0.215],
]);

function createVeinTransforms() {
    const transforms = [];

    GALLERY_BAYS.forEach(({ z, scale }) => {
        COLUMN_SIDES.forEach((side) => {
            transforms.push(
                createTransform(
                    [side * COLUMN_X * scale, 0, z],
                    scale
                )
            );
        });
    });

    return transforms;
}

const VEIN_TRANSFORMS = createVeinTransforms();

// ======================================================
// CAPITAL LEAVES - 64 INSTANCES
// ======================================================

function createLeafTransforms() {
    const transforms = [];

    GALLERY_BAYS.forEach(({ z, scale }) => {
        COLUMN_SIDES.forEach((side) => {
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;

                transforms.push(
                    createTransform(
                        [
                            side * COLUMN_X * scale +
                            Math.cos(angle) * 0.25 * scale,

                            4.25 * scale,

                            z +
                            Math.sin(angle) * 0.25 * scale,
                        ],

                        [
                            0.8 * scale,
                            1.45 * scale,
                            0.65 * scale,
                        ],

                        [
                            0,
                            -angle,
                            Math.cos(angle) * -0.35,
                        ]
                    )
                );
            }
        });
    });

    return transforms;
}

const LEAF_TRANSFORMS = createLeafTransforms();

// ======================================================
// ARCH TRANSFORMS
// ======================================================

function createArchTransforms(y, zOffset = 0) {
    return GALLERY_BAYS.map(({ z, scale }) =>
        createTransform(
            [
                0,
                y * scale,
                z + zOffset * scale,
            ],
            scale
        )
    );
}

const ARCH_SHADOW_TRANSFORMS =
    createArchTransforms(2.35, -0.075);

const ARCH_OUTER_TRANSFORMS =
    createArchTransforms(2.35, 0);

const ARCH_INNER_TRANSFORMS =
    createArchTransforms(2.35, 0.035);

const ARCH_MOLDING_TRANSFORMS =
    createArchTransforms(2.35, -0.025);

const ARCH_KEYSTONE_TRANSFORMS =
    createArchTransforms(4.48, 0.04);

// ======================================================
// CEILING TRANSFORMS
// ======================================================

function createCeilingTransforms(x, y, z) {
    return CEILING_PANELS.map(({ z: panelZ, scale }) =>
        createTransform(
            [
                x * scale,
                4.65 * scale + y * scale,
                panelZ + z * scale,
            ],
            scale
        )
    );
}

const CEILING_PANEL_TRANSFORMS =
    createCeilingTransforms(0, 0, 0);

const CEILING_FRONT_TRANSFORMS =
    createCeilingTransforms(0, -0.005, -0.73);

const CEILING_BACK_TRANSFORMS =
    createCeilingTransforms(0, -0.005, 0.73);

const CEILING_LEFT_TRANSFORMS =
    createCeilingTransforms(-1.91, -0.005, 0);

const CEILING_RIGHT_TRANSFORMS =
    createCeilingTransforms(1.91, -0.005, 0);

const CEILING_RECESS_TRANSFORMS =
    createCeilingTransforms(0, -0.038, 0);

const CEILING_ORNAMENT_TRANSFORMS =
    createCeilingTransforms(0, -0.075, 0);

// ======================================================
// REUSABLE INSTANCED MESH
// ======================================================

function InstanceBatch({
    geometry,
    material,
    transforms,
}) {
    const meshRef = useRef(null);

    useLayoutEffect(() => {
        const mesh = meshRef.current;

        if (!mesh) return;

        const dummy = new THREE.Object3D();

        transforms.forEach((item, index) => {
            dummy.position.set(...item.position);

            dummy.rotation.set(...item.rotation);

            dummy.scale.set(...item.scale);

            dummy.updateMatrix();

            mesh.setMatrixAt(index, dummy.matrix);
        });

        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();

    }, [transforms]);

    return (
        <instancedMesh
            ref={meshRef}
            args={[
                geometry,
                material,
                transforms.length,
            ]}
            castShadow={false}
            receiveShadow={false}
            frustumCulled
        />
    );
}

// ======================================================
// ROYAL MARBLE COLUMNS
// ======================================================

function RoyalColumns() {
    return (
        <group name="optimized-royal-marble-columns">

            {/* Column bases */}

            <InstanceBatch
                geometry={BASE_GOLD_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={COLUMN_BASES}
            />

            <InstanceBatch
                geometry={BASE_MARBLE_GEOMETRY}
                material={DARK_MARBLE_MATERIAL}
                transforms={COLUMN_MARBLE_BASES}
            />

            <InstanceBatch
                geometry={BASE_HIGHLIGHT_GEOMETRY}
                material={GOLD_HIGHLIGHT_MATERIAL}
                transforms={COLUMN_HIGHLIGHTS}
            />

            {/* Main marble shafts */}

            <InstanceBatch
                geometry={COLUMN_SHAFT_GEOMETRY}
                material={DARK_MARBLE_MATERIAL}
                transforms={COLUMN_SHAFTS}
            />

            {/* Vertical fluting */}

            <InstanceBatch
                geometry={FLUTE_GEOMETRY}
                material={FLUTE_MATERIAL}
                transforms={FLUTE_TRANSFORMS}
            />

            {/* Gold marble veins */}

            <InstanceBatch
                geometry={VEIN_A_GEOMETRY}
                material={VEIN_MATERIAL}
                transforms={VEIN_TRANSFORMS}
            />

            <InstanceBatch
                geometry={VEIN_B_GEOMETRY}
                material={VEIN_MATERIAL}
                transforms={VEIN_TRANSFORMS}
            />

            {/* Decorative collars */}

            <InstanceBatch
                geometry={LOWER_COLLAR_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={COLUMN_LOWER_COLLARS}
            />

            <InstanceBatch
                geometry={UPPER_COLLAR_GEOMETRY}
                material={GOLD_HIGHLIGHT_MATERIAL}
                transforms={COLUMN_UPPER_COLLARS}
            />

            {/* Column capitals */}

            <InstanceBatch
                geometry={CAPITAL_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={COLUMN_CAPITALS}
            />

            <InstanceBatch
                geometry={SHADOW_GROOVE_GEOMETRY}
                material={SHADOW_MATERIAL}
                transforms={COLUMN_GROOVES}
            />

            {/* Decorative leaves */}

            <InstanceBatch
                geometry={CAPITAL_LEAF_GEOMETRY}
                material={GOLD_HIGHLIGHT_MATERIAL}
                transforms={LEAF_TRANSFORMS}
            />

            {/* Capital top details */}

            <InstanceBatch
                geometry={CAPITAL_ABACUS_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={COLUMN_ABACUSES}
            />

            <InstanceBatch
                geometry={CAPITAL_TOP_GEOMETRY}
                material={DARK_MARBLE_MATERIAL}
                transforms={COLUMN_TOPS}
            />

        </group>
    );
}

// ======================================================
// GOLDEN PALACE ARCHES
// ======================================================

function RoyalArches() {
    return (
        <group name="optimized-golden-arches">

            {/* Dark shadow reveal */}

            <InstanceBatch
                geometry={ARCH_SHADOW_GEOMETRY}
                material={SHADOW_MATERIAL}
                transforms={ARCH_SHADOW_TRANSFORMS}
            />

            {/* Outer gold arch */}

            <InstanceBatch
                geometry={ARCH_OUTER_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={ARCH_OUTER_TRANSFORMS}
            />

            {/* Inner gold highlight */}

            <InstanceBatch
                geometry={ARCH_INNER_GEOMETRY}
                material={GOLD_HIGHLIGHT_MATERIAL}
                transforms={ARCH_INNER_TRANSFORMS}
            />

            {/* Inner black molding */}

            <InstanceBatch
                geometry={ARCH_MOLDING_GEOMETRY}
                material={SHADOW_MATERIAL}
                transforms={ARCH_MOLDING_TRANSFORMS}
            />

            {/* Decorative keystones */}

            <InstanceBatch
                geometry={ARCH_KEYSTONE_GEOMETRY}
                material={GOLD_HIGHLIGHT_MATERIAL}
                transforms={ARCH_KEYSTONE_TRANSFORMS}
            />

        </group>
    );
}

// ======================================================
// DARK GOLD COFFERED CEILING
// ======================================================

function RoyalCeiling() {
    return (
        <group name="optimized-coffered-ceiling">

            <InstanceBatch
                geometry={CEILING_PANEL_GEOMETRY}
                material={CEILING_MATERIAL}
                transforms={CEILING_PANEL_TRANSFORMS}
            />

            <InstanceBatch
                geometry={CEILING_LONG_TRIM_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={CEILING_FRONT_TRANSFORMS}
            />

            <InstanceBatch
                geometry={CEILING_LONG_TRIM_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={CEILING_BACK_TRANSFORMS}
            />

            <InstanceBatch
                geometry={CEILING_SIDE_TRIM_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={CEILING_LEFT_TRANSFORMS}
            />

            <InstanceBatch
                geometry={CEILING_SIDE_TRIM_GEOMETRY}
                material={GOLD_MATERIAL}
                transforms={CEILING_RIGHT_TRANSFORMS}
            />

            <InstanceBatch
                geometry={CEILING_RECESS_GEOMETRY}
                material={RECESS_MATERIAL}
                transforms={CEILING_RECESS_TRANSFORMS}
            />

            <InstanceBatch
                geometry={CEILING_ORNAMENT_GEOMETRY}
                material={GOLD_HIGHLIGHT_MATERIAL}
                transforms={CEILING_ORNAMENT_TRANSFORMS}
            />

        </group>
    );
}

// ======================================================
// MAIN ARCHITECTURE
// ======================================================

export function RoyalArchitecture() {
    return (
        <group
            name="royal-marble-palace-architecture"
            dispose={null}
        >
            <RoyalColumns />

            <RoyalArches />

            <RoyalCeiling />

            {/* Two shared warm corridor lights */}

            <pointLight
                position={[-1.35, 3.15, -2.2]}
                color="#C99A55"
                intensity={0.55}
                distance={6}
                decay={2}
            />

            <pointLight
                position={[1.35, 3.05, -4.5]}
                color="#B98A49"
                intensity={0.45}
                distance={5}
                decay={2}
            />

        </group>
    );
}

export default RoyalArchitecture;
