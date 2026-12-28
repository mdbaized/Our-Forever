
import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

const GOLD = '#C89D4C';
const WARM_GOLD = '#FFE2A8';

// ======================================================
// SHARED MATERIALS
// ======================================================

const GOLD_MATERIAL = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.92,
    roughness: 0.22,
});

const BULB_MATERIAL = new THREE.MeshStandardMaterial({
    color: WARM_GOLD,
    emissive: WARM_GOLD,
    emissiveIntensity: 0.55,
    roughness: 0.25,
});

const BULB_CORE_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#FFF0C9',
});

const CRYSTAL_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#FFF8E9',
    metalness: 0.15,
    roughness: 0.16,
    emissive: '#4A3518',
    emissiveIntensity: 0.12,
});

// ======================================================
// SHARED LOW-POLY GEOMETRIES
// ======================================================

// Repeated chandelier details

const ARM_GEOMETRY = new THREE.CylinderGeometry(
    0.025, 0.035, 0.56, 8
);

const HOLDER_GEOMETRY = new THREE.CylinderGeometry(
    0.075, 0.09, 0.16, 10
);

const BULB_GEOMETRY = new THREE.SphereGeometry(
    0.095, 12, 10
);

const CORE_GEOMETRY = new THREE.SphereGeometry(
    0.025, 6, 6
);

const ORNAMENT_GEOMETRY = new THREE.SphereGeometry(
    0.055, 8, 8
);

// Crystal details

const DROP_STEM_GEOMETRY = new THREE.CylinderGeometry(
    0.009, 0.009, 0.18, 5
);

const DROP_CRYSTAL_GEOMETRY = new THREE.OctahedronGeometry(
    0.09, 0
);

const DROP_BEAD_GEOMETRY = new THREE.SphereGeometry(
    0.025, 6, 6
);

const STRAND_GEOMETRY = new THREE.CylinderGeometry(
    0.009, 0.009, 0.24, 5
);

// Main chandelier architecture

const SUSPENSION_GEOMETRY = new THREE.CylinderGeometry(
    0.035, 0.035, 0.42, 8
);

const CROWN_GEOMETRY = new THREE.SphereGeometry(
    0.15, 10, 8
);

const MAIN_STEM_GEOMETRY = new THREE.CylinderGeometry(
    0.055, 0.09, 0.55, 10
);

// Reduced radial segments for decorative rings

const UPPER_RING_GEOMETRY = new THREE.TorusGeometry(
    0.47, 0.035, 6, 28
);

const MAIN_RING_GEOMETRY = new THREE.TorusGeometry(
    0.78, 0.045, 6, 32
);

const LOWER_RING_GEOMETRY = new THREE.TorusGeometry(
    0.43, 0.027, 6, 28
);

// ======================================================
// THREE CHANDELIER CONFIGURATIONS
// ======================================================

const CHANDELIER_CONFIGS = [
    {
        position: [0, 3.95, -0.65],
        scale: 0.8,
    },
    {
        position: [0, 3.78, -3.45],
        scale: 0.55,
    },
    {
        position: [0, 3.58, -5.65],
        scale: 0.42,
    },
];

// ======================================================
// RADIAL TRANSFORM GENERATOR
// ======================================================

function createRadialTransforms(count, radius, y) {
    return Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2;

        return {
            position: [
                Math.cos(angle) * radius,
                y,
                Math.sin(angle) * radius,
            ],
            rotationY: -angle,
            scale: 1,
        };
    });
}

const ARM_TRANSFORMS = createRadialTransforms(
    8, 0.59, 0.02
);

const CANDLE_TRANSFORMS = createRadialTransforms(
    8, 0.78, 0
);

const BULB_TRANSFORMS = createRadialTransforms(
    8, 0.78, 0.17
);

const CORE_TRANSFORMS = createRadialTransforms(
    8, 0.78, 0.27
);

const ORNAMENT_TRANSFORMS = createRadialTransforms(
    8, 0.78, -0.10
);

// ======================================================
// CRYSTAL DROP TRANSFORMS
// ======================================================

function createCrystalDropTransforms() {
    const drops = [];

    // Eight radial crystal drops

    for (let index = 0; index < 8; index++) {
        const angle = (index / 8) * Math.PI * 2;

        drops.push({
            position: [
                Math.cos(angle) * 0.59,
                -0.32,
                Math.sin(angle) * 0.59,
            ],
            scale: 0.85,
        });
    }

    // Sixteen hanging crystal strands

    for (let index = 0; index < 16; index++) {
        const angle = (index / 16) * Math.PI * 2;
        const radius = index % 2 === 0 ? 0.7 : 0.58;

        drops.push({
            position: [
                Math.cos(angle) * radius,
                -0.60,
                Math.sin(angle) * radius,
            ],
            scale: 0.58,
        });
    }

    // Main central pendant

    drops.push({
        position: [0, -0.86, 0],
        scale: 1.65,
    });

    return drops;
}

const DROP_TRANSFORMS = createCrystalDropTransforms();

const STRAND_TRANSFORMS = Array.from(
    { length: 16 },
    (_, index) => {
        const angle = (index / 16) * Math.PI * 2;
        const radius = index % 2 === 0 ? 0.7 : 0.58;

        return {
            position: [
                Math.cos(angle) * radius,
                -0.44,
                Math.sin(angle) * radius,
            ],
            scale: 1,
        };
    }
);

// ======================================================
// COMBINE ALL THREE CHANDELIERS INTO ONE INSTANCE BATCH
// ======================================================

function combineChandelierTransforms(transforms) {
    const combined = [];

    CHANDELIER_CONFIGS.forEach((chandelier) => {
        const [originX, originY, originZ] = chandelier.position;
        const groupScale = chandelier.scale;

        transforms.forEach((item) => {
            const [localX, localY, localZ] = item.position;

            combined.push({
                position: [
                    originX + localX * groupScale,
                    originY + localY * groupScale,
                    originZ + localZ * groupScale,
                ],

                rotation:
                    item.rotation ?? [
                        0,
                        item.rotationY ?? 0,
                        0,
                    ],

                scale: (item.scale ?? 1) * groupScale,
            });
        });
    });

    return combined;
}

// ======================================================
// COMBINE CRYSTAL COMPONENTS
// ======================================================

const DROP_STEM_TRANSFORMS = DROP_TRANSFORMS.map((drop) => ({
    position: [
        drop.position[0],
        drop.position[1] + 0.09 * drop.scale,
        drop.position[2],
    ],
    scale: drop.scale,
}));

const DROP_CRYSTAL_BODY_TRANSFORMS = DROP_TRANSFORMS.map((drop) => ({
    position: [
        drop.position[0],
        drop.position[1] - 0.055 * drop.scale,
        drop.position[2],
    ],
    scale: drop.scale,
}));

const DROP_BEAD_TRANSFORMS = DROP_TRANSFORMS.map((drop) => ({
    position: [
        drop.position[0],
        drop.position[1] - 0.17 * drop.scale,
        drop.position[2],
    ],
    scale: drop.scale,
}));

// ======================================================
// COMBINED WORLD TRANSFORMS
// ======================================================

const ALL_TRANSFORMS = {
    arms: combineChandelierTransforms(ARM_TRANSFORMS),

    holders: combineChandelierTransforms(CANDLE_TRANSFORMS),

    bulbs: combineChandelierTransforms(BULB_TRANSFORMS),

    cores: combineChandelierTransforms(CORE_TRANSFORMS),

    ornaments: combineChandelierTransforms(ORNAMENT_TRANSFORMS),

    strands: combineChandelierTransforms(STRAND_TRANSFORMS),

    dropStems: combineChandelierTransforms(
        DROP_STEM_TRANSFORMS
    ),

    dropCrystals: combineChandelierTransforms(
        DROP_CRYSTAL_BODY_TRANSFORMS
    ),

    dropBeads: combineChandelierTransforms(
        DROP_BEAD_TRANSFORMS
    ),
};

// ======================================================
// MAIN CHANDELIER STRUCTURAL TRANSFORMS
// ======================================================

function createStructuralTransforms(localY, rotation = [0, 0, 0]) {
    return CHANDELIER_CONFIGS.map((chandelier) => ({
        position: [
            chandelier.position[0],
            chandelier.position[1] + localY * chandelier.scale,
            chandelier.position[2],
        ],

        rotation,

        scale: chandelier.scale,
    }));
}

const STRUCTURAL_TRANSFORMS = {
    suspensions: createStructuralTransforms(0.76),

    crowns: createStructuralTransforms(0.51),

    centralStems: createStructuralTransforms(0.22),

    upperRings: createStructuralTransforms(
        0.06,
        [Math.PI / 2, 0, 0]
    ),

    mainRings: createStructuralTransforms(
        -0.28,
        [Math.PI / 2, 0, 0]
    ),

    lowerRings: createStructuralTransforms(
        -0.65,
        [Math.PI / 2, 0, 0]
    ),
};

// ======================================================
// ALL CHANDELIER TRANSFORMS
// ======================================================

const BATCHED_TRANSFORMS = {
    ...ALL_TRANSFORMS,
    ...STRUCTURAL_TRANSFORMS,
};

// ======================================================
// APPLY INSTANCE MATRICES
// ======================================================

function updateInstances(ref, transforms, dummy) {
    const mesh = ref.current;

    if (!mesh) return;

    transforms.forEach((item, index) => {
        dummy.position.set(
            ...item.position
        );

        dummy.rotation.set(
            ...(item.rotation ?? [0, 0, 0])
        );

        dummy.scale.setScalar(
            item.scale ?? 1
        );

        dummy.updateMatrix();

        mesh.setMatrixAt(
            index,
            dummy.matrix
        );
    });

    mesh.instanceMatrix.needsUpdate = true;

    mesh.computeBoundingSphere();
}

// ======================================================
// SINGLE BATCHED CHANDELIER ENVIRONMENT
// ======================================================

function InstancedChandelierDetails() {
    const armRef = useRef(null);
    const holderRef = useRef(null);
    const bulbRef = useRef(null);
    const coreRef = useRef(null);
    const ornamentRef = useRef(null);

    const strandRef = useRef(null);

    const dropStemRef = useRef(null);
    const dropCrystalRef = useRef(null);
    const dropBeadRef = useRef(null);

    const suspensionRef = useRef(null);
    const crownRef = useRef(null);
    const centralStemRef = useRef(null);

    const upperRingRef = useRef(null);
    const mainRingRef = useRef(null);
    const lowerRingRef = useRef(null);

    useLayoutEffect(() => {
        const dummy = new THREE.Object3D();

        // Repeated chandelier details

        updateInstances(
            armRef,
            BATCHED_TRANSFORMS.arms,
            dummy
        );

        updateInstances(
            holderRef,
            BATCHED_TRANSFORMS.holders,
            dummy
        );

        updateInstances(
            bulbRef,
            BATCHED_TRANSFORMS.bulbs,
            dummy
        );

        updateInstances(
            coreRef,
            BATCHED_TRANSFORMS.cores,
            dummy
        );

        updateInstances(
            ornamentRef,
            BATCHED_TRANSFORMS.ornaments,
            dummy
        );

        updateInstances(
            strandRef,
            BATCHED_TRANSFORMS.strands,
            dummy
        );

        // Crystal components

        updateInstances(
            dropStemRef,
            BATCHED_TRANSFORMS.dropStems,
            dummy
        );

        updateInstances(
            dropCrystalRef,
            BATCHED_TRANSFORMS.dropCrystals,
            dummy
        );

        updateInstances(
            dropBeadRef,
            BATCHED_TRANSFORMS.dropBeads,
            dummy
        );

        // Main chandelier architecture

        updateInstances(
            suspensionRef,
            BATCHED_TRANSFORMS.suspensions,
            dummy
        );

        updateInstances(
            crownRef,
            BATCHED_TRANSFORMS.crowns,
            dummy
        );

        updateInstances(
            centralStemRef,
            BATCHED_TRANSFORMS.centralStems,
            dummy
        );

        // Decorative rings

        updateInstances(
            upperRingRef,
            BATCHED_TRANSFORMS.upperRings,
            dummy
        );

        updateInstances(
            mainRingRef,
            BATCHED_TRANSFORMS.mainRings,
            dummy
        );

        updateInstances(
            lowerRingRef,
            BATCHED_TRANSFORMS.lowerRings,
            dummy
        );

    }, []);

    return (
        <group dispose={null}>

            {/* ==========================================
                REPEATED CHANDELIER DETAILS
            ========================================== */}

            <instancedMesh
                ref={armRef}
                args={[
                    ARM_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.arms.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={holderRef}
                args={[
                    HOLDER_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.holders.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={bulbRef}
                args={[
                    BULB_GEOMETRY,
                    BULB_MATERIAL,
                    BATCHED_TRANSFORMS.bulbs.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={coreRef}
                args={[
                    CORE_GEOMETRY,
                    BULB_CORE_MATERIAL,
                    BATCHED_TRANSFORMS.cores.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={ornamentRef}
                args={[
                    ORNAMENT_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.ornaments.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* ==========================================
                CRYSTAL STRANDS
            ========================================== */}

            <instancedMesh
                ref={strandRef}
                args={[
                    STRAND_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.strands.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={dropStemRef}
                args={[
                    DROP_STEM_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.dropStems.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={dropCrystalRef}
                args={[
                    DROP_CRYSTAL_GEOMETRY,
                    CRYSTAL_MATERIAL,
                    BATCHED_TRANSFORMS.dropCrystals.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={dropBeadRef}
                args={[
                    DROP_BEAD_GEOMETRY,
                    CRYSTAL_MATERIAL,
                    BATCHED_TRANSFORMS.dropBeads.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* ==========================================
                THREE MAIN CHANDELIER STRUCTURES
            ========================================== */}

            <instancedMesh
                ref={suspensionRef}
                args={[
                    SUSPENSION_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.suspensions.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={crownRef}
                args={[
                    CROWN_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.crowns.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={centralStemRef}
                args={[
                    MAIN_STEM_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.centralStems.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            {/* ==========================================
                GOLD DECORATIVE RINGS
            ========================================== */}

            <instancedMesh
                ref={upperRingRef}
                args={[
                    UPPER_RING_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.upperRings.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={mainRingRef}
                args={[
                    MAIN_RING_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.mainRings.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

            <instancedMesh
                ref={lowerRingRef}
                args={[
                    LOWER_RING_GEOMETRY,
                    GOLD_MATERIAL,
                    BATCHED_TRANSFORMS.lowerRings.length,
                ]}
                castShadow={false}
                receiveShadow={false}
            />

        </group>
    );
}

// ======================================================
// MAIN ROYAL CRYSTAL CHANDELIERS
// ======================================================

export function RoyalChandeliers() {
    return (
        <group
            name="royal-crystal-chandeliers"
            dispose={null}
        >
            {/* All three chandeliers share one instanced environment */}
            <InstancedChandelierDetails />
        </group>
    );
}

export default RoyalChandeliers;
