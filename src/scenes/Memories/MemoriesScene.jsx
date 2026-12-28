
import { useEffect, useMemo, useRef, useState } from 'react';
import { Billboard, Html, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { CHAPTER_V_MEMORIES } from '../../data/chapterVPhotos';

// ======================================================
// CONFIGURATION
// ======================================================

const GOLD = '#D4AF37';
const CHAMPAGNE = '#E8C77E';

const CARD_COUNT = 20;
const MOBILE_BREAKPOINT = 768;

const HELIX_TURNS = 2.4;
const FOCUS_Y = 0.05;

const FRAME_WIDTH = 0.88;
const FRAME_HEIGHT = 1.14;
const FRAME_DEPTH = 0.10;

const PHOTO_WIDTH = 0.70;
const PHOTO_HEIGHT = 0.96;

const PHOTO_Z = FRAME_DEPTH / 2 + 0.012;
const ACTIVE_CARD_FORWARD_OFFSET = 0.60;

// ======================================================
// CHAPTER V PHOTO DATA
// Only new JPEG photos.
// ======================================================

const MEMORY_ITEMS = Array.from(
    { length: CARD_COUNT },
    (_, index) => {
        const source = CHAPTER_V_MEMORIES[index] ?? null;
        const number = String(index + 1).padStart(2, '0');

        const image =
            typeof source?.image === 'string' &&
                source.image.startsWith('/images/chapter-v/') &&
                source.image.toLowerCase().endsWith('.jpeg')
                ? source.image
                : null;

        return {
            id: `helix-memory-${index + 1}`,
            image,
            caption: source?.title || `OUR MEMORY ${number}`,
            date: source?.date || 'A MOMENT TO REMEMBER',
        };
    }
);

const IMAGE_PATHS = [
    ...new Set(
        MEMORY_ITEMS
            .map((memory) => memory.image)
            .filter(Boolean)
    ),
];

// ======================================================
// FRAME GEOMETRY HELPER
// ======================================================

function createFrameRingGeometry({
    outerWidth,
    outerHeight,
    innerWidth,
    innerHeight,
    depth = 0.035,
    bevel = 0.004,
}) {
    const shape = new THREE.Shape();

    shape.moveTo(-outerWidth / 2, -outerHeight / 2);
    shape.lineTo(outerWidth / 2, -outerHeight / 2);
    shape.lineTo(outerWidth / 2, outerHeight / 2);
    shape.lineTo(-outerWidth / 2, outerHeight / 2);
    shape.closePath();

    const hole = new THREE.Path();

    hole.moveTo(-innerWidth / 2, -innerHeight / 2);
    hole.lineTo(-innerWidth / 2, innerHeight / 2);
    hole.lineTo(innerWidth / 2, innerHeight / 2);
    hole.lineTo(innerWidth / 2, -innerHeight / 2);
    hole.closePath();

    shape.holes.push(hole);

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        steps: 1,
        bevelEnabled: bevel > 0,
        bevelSegments: 2,
        bevelSize: bevel,
        bevelThickness: bevel,
        curveSegments: 1,
    });

    geometry.translate(0, 0, -depth / 2);

    return geometry;
}

// ======================================================
// SHARED GEOMETRIES
// ======================================================

const FRAME_BACKING_GEOMETRY = new THREE.BoxGeometry(
    FRAME_WIDTH,
    FRAME_HEIGHT,
    FRAME_DEPTH
);

const FRAME_REAR_PLATE_GEOMETRY = new THREE.PlaneGeometry(
    PHOTO_WIDTH + 0.015,
    PHOTO_HEIGHT + 0.015
);

const FRAME_RING_GEOMETRY = createFrameRingGeometry({
    outerWidth: FRAME_WIDTH,
    outerHeight: FRAME_HEIGHT,
    innerWidth: PHOTO_WIDTH + 0.018,
    innerHeight: PHOTO_HEIGHT + 0.018,
    depth: 0.035,
    bevel: 0.005,
});

const ACTIVE_RIM_GEOMETRY = createFrameRingGeometry({
    outerWidth: FRAME_WIDTH + 0.045,
    outerHeight: FRAME_HEIGHT + 0.045,
    innerWidth: FRAME_WIDTH + 0.012,
    innerHeight: FRAME_HEIGHT + 0.012,
    depth: 0.012,
    bevel: 0.002,
});

const PHOTO_GEOMETRY = new THREE.PlaneGeometry(
    PHOTO_WIDTH,
    PHOTO_HEIGHT
);

const FLOOR_GEOMETRY = new THREE.PlaneGeometry(18, 18);

const STUD_GEOMETRY = new THREE.SphereGeometry(
    0.018,
    7,
    7
);

const FLOOR_RING_GEOMETRIES = [
    new THREE.TorusGeometry(1.15, 0.017, 6, 96),
    new THREE.TorusGeometry(1.75, 0.011, 6, 96),
    new THREE.TorusGeometry(2.35, 0.009, 6, 96),
    new THREE.TorusGeometry(2.95, 0.007, 6, 96),
];

// ======================================================
// SHARED MATERIALS
// All solid frame materials are opaque.
// ======================================================

const BACKING_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#1C150E',
    metalness: 0.4,
    roughness: 0.7,
    opacity: 1,
    transparent: false,
    depthWrite: true,
    side: THREE.DoubleSide,
});

const REAR_PLATE_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#16110C',
    metalness: 0.4,
    roughness: 0.7,
    transparent: false,
    opacity: 1,
    depthWrite: true,
    side: THREE.DoubleSide,
});

const GOLD_FRAME_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#D4AF37',
    metalness: 0.85,
    roughness: 0.25,
    opacity: 1,
    transparent: false,
    depthWrite: true,
    emissive: '#54380E',
    emissiveIntensity: 0.26,
    side: THREE.DoubleSide,
});

const ACTIVE_FRAME_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#D4AF37',
    metalness: 0.90,
    roughness: 0.20,
    opacity: 1,
    transparent: false,
    depthWrite: true,
    emissive: '#A87819',
    emissiveIntensity: 0.55,
    side: THREE.DoubleSide,
});

const ACTIVE_RIM_MATERIAL = new THREE.MeshStandardMaterial({
    color: CHAMPAGNE,
    metalness: 0.92,
    roughness: 0.20,
    opacity: 1,
    transparent: false,
    depthWrite: true,
    side: THREE.DoubleSide,
});

const STUD_MATERIAL = new THREE.MeshStandardMaterial({
    color: CHAMPAGNE,
    metalness: 0.95,
    roughness: 0.18,
    emissive: GOLD,
    emissiveIntensity: 0.22,
});

const HELIX_RIBBON_MATERIAL = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.85,
    roughness: 0.25,
    emissive: '#70490E',
    emissiveIntensity: 0.35,
});

const HELIX_EDGE_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#F0D08A',
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
});

const FLOOR_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#070707',
    metalness: 0.88,
    roughness: 0.19,
    side: THREE.DoubleSide,
});

const FLOOR_RING_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#A9823E',
    metalness: 0.9,
    roughness: 0.25,
    emissive: '#53380F',
    emissiveIntensity: 0.22,
});

const FLOOR_VEIN_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#967039',
    transparent: true,
    opacity: 0.25,
});

const FALLBACK_PHOTO_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#302313',
    side: THREE.DoubleSide,
});

// ======================================================
// FALLBACK MEMORY ARTWORK
// ======================================================

function createFallbackTexture() {
    const canvas = document.createElement('canvas');

    canvas.width = 480;
    canvas.height = 640;

    const ctx = canvas.getContext('2d');

    const background = ctx.createLinearGradient(
        0, 0, 480, 640
    );

    background.addColorStop(0, '#302313');
    background.addColorStop(0.52, '#100D08');
    background.addColorStop(1, '#261A0A');

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 480, 640);

    const glow = ctx.createRadialGradient(
        240, 290, 20, 240, 290, 250
    );

    glow.addColorStop(0, 'rgba(212,175,55,0.28)');
    glow.addColorStop(1, 'rgba(212,175,55,0)');

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 480, 640);

    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.strokeRect(22, 22, 436, 596);

    ctx.strokeStyle = 'rgba(232,199,126,0.48)';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 38, 404, 564);

    ctx.beginPath();
    ctx.arc(240, 286, 82, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = CHAMPAGNE;
    ctx.font = 'italic 44px Georgia';
    ctx.fillText('Our', 240, 278);
    ctx.fillText('Forever', 240, 330);

    ctx.font = '17px Georgia';
    ctx.fillStyle = '#B99752';
    ctx.fillText('A MEMORY TO TREASURE', 240, 535);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    return texture;
}

// ======================================================
// CENTRAL MEMORY TEXTURE LOADER
// ======================================================

function useHelixTextures(gl, isMobile) {
    const [assets, setAssets] = useState({
        materials: {},
        fallbackMaterial: null,
    });

    useEffect(() => {
        let cancelled = false;

        const loader = new THREE.TextureLoader();

        const loadedTextures = [];
        const loadedMaterials = [];

        const fallbackTexture = createFallbackTexture();

        fallbackTexture.anisotropy = Math.min(
            isMobile ? 2 : 4,
            gl.capabilities.getMaxAnisotropy()
        );

        const fallbackMaterial = new THREE.MeshBasicMaterial({
            map: fallbackTexture,
            toneMapped: false,
            side: THREE.DoubleSide,
        });

        loadedTextures.push(fallbackTexture);
        loadedMaterials.push(fallbackMaterial);

        setAssets({
            materials: {},
            fallbackMaterial,
        });

        IMAGE_PATHS.forEach((path) => {
            loader.load(
                path,
                (texture) => {
                    if (cancelled) {
                        texture.dispose();
                        return;
                    }

                    texture.colorSpace = THREE.SRGBColorSpace;

                    texture.anisotropy = Math.min(
                        isMobile ? 2 : 4,
                        gl.capabilities.getMaxAnisotropy()
                    );

                    // Portrait cover crop.
                    const imageAspect =
                        texture.image.width / texture.image.height;

                    const frameAspect = PHOTO_WIDTH / PHOTO_HEIGHT;

                    if (imageAspect > frameAspect) {
                        const repeatX = frameAspect / imageAspect;

                        texture.repeat.set(repeatX, 1);
                        texture.offset.set((1 - repeatX) / 2, 0);
                    } else {
                        const repeatY = imageAspect / frameAspect;

                        texture.repeat.set(1, repeatY);
                        texture.offset.set(0, (1 - repeatY) / 2);
                    }

                    texture.minFilter = THREE.LinearMipmapLinearFilter;
                    texture.magFilter = THREE.LinearFilter;
                    texture.generateMipmaps = true;
                    texture.needsUpdate = true;

                    const material = new THREE.MeshBasicMaterial({
                        map: texture,
                        toneMapped: false,
                        side: THREE.FrontSide,
                    });

                    loadedTextures.push(texture);
                    loadedMaterials.push(material);

                    setAssets((previous) => ({
                        ...previous,
                        materials: {
                            ...previous.materials,
                            [path]: material,
                        },
                    }));
                },
                undefined,
                (error) => {
                    if (!cancelled) {
                        console.warn(
                            `Memory image could not be loaded: ${path}`,
                            error
                        );
                    }
                }
            );
        });

        return () => {
            cancelled = true;

            loadedMaterials.forEach((material) => material.dispose());
            loadedTextures.forEach((texture) => texture.dispose());
        };
    }, [gl, isMobile]);

    return assets;
}

// ======================================================
// HELIX PATH AND CARD POSITIONS
// ======================================================

function createHelixCurve(radius, height, turns) {
    const points = [];
    const segments = 240;

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const angle = t * turns * Math.PI * 2;

        points.push(
            new THREE.Vector3(
                radius * Math.sin(angle),
                (t - 0.5) * height,
                radius * Math.cos(angle)
            )
        );
    }

    return new THREE.CatmullRomCurve3(
        points,
        false,
        'centripetal',
        0.5
    );
}

function getHelixPose(index, radius, height, turns) {
    const t = index / (CARD_COUNT - 1);
    const angle = t * turns * Math.PI * 2;

    return {
        angle,
        position: [
            radius * Math.sin(angle),
            (t - 0.5) * height,
            radius * Math.cos(angle),
        ],
        rotationY: angle,
    };
}

function modulo(value, length) {
    return ((value % length) + length) % length;
}

function getNearestTargetRotation(index, currentRotation, angleStep) {
    const base = -index * angleStep;

    const fullTurnCount = Math.round(
        (currentRotation - base) / (Math.PI * 2)
    );

    return base + fullTurnCount * Math.PI * 2;
}

// ======================================================
// ASCENDING GOLDEN RIBBON
// Radius reduced by 0.35.
// ======================================================

function createHelixRibbonSet(radius, height, turns) {
    const mainCurve = createHelixCurve(radius, height, turns);
    const leftCurve = createHelixCurve(radius + 0.075, height, turns);
    const rightCurve = createHelixCurve(radius - 0.075, height, turns);

    return {
        main: new THREE.TubeGeometry(mainCurve, 320, 0.043, 8, false),
        left: new THREE.TubeGeometry(leftCurve, 320, 0.009, 5, false),
        right: new THREE.TubeGeometry(rightCurve, 320, 0.009, 5, false),
    };
}

function AscendingGoldenHelix({ geometrySet }) {
    return (
        <group name="ascending-golden-helix-ribbon">
            <mesh
                geometry={geometrySet.main}
                material={HELIX_RIBBON_MATERIAL}
            />

            <mesh
                geometry={geometrySet.left}
                material={HELIX_EDGE_MATERIAL}
            />

            <mesh
                geometry={geometrySet.right}
                material={HELIX_EDGE_MATERIAL}
            />
        </group>
    );
}

// ======================================================
// YEAR MARKERS — 2025 BOTTOM-LEFT / 2026 TOP-RIGHT
// ======================================================

function HelixYearMarkers({ radius, height, isMobile }) {
    const milestones = [
        {
            year: '2025',
            x: -(radius + 0.75),
            y: -height / 2 - 0.15,
        },
        {
            year: '2026',
            x: radius + 0.75,
            y: height / 2 + 0.15,
        },
    ];

    return (
        <group name="floating-gold-year-markers">
            {milestones.map(({ year, x, y }) => (
                <Billboard
                    key={year}
                    position={[x, y, 0.45]}
                    follow
                >
                    <Text
                        fontSize={isMobile ? 0.18 : 0.28}
                        anchorX="center"
                        anchorY="middle"
                        textAlign="center"
                        letterSpacing={0.10}
                    >
                        {year}

                        <meshStandardMaterial
                            color={GOLD}
                            metalness={0.95}
                            roughness={0.20}
                            emissive="#A87819"
                            emissiveIntensity={0.65}
                        />
                    </Text>
                </Billboard>
            ))}
        </group>
    );
}

// ======================================================
// INDIVIDUAL MEMORY FRAME
// Solid opaque backing + double-sided gold borders.
// ======================================================

function HelixMemoryCard({
    memory,
    index,
    pose,
    activeIndex,
    assets,
    active,
    isMobile,
    onSelect,
    swipeRef,
}) {
    const cardRef = useRef(null);

    const selected = index === activeIndex;

    const photoMaterial =
        assets.materials[memory.image] ??
        assets.fallbackMaterial ??
        FALLBACK_PHOTO_MATERIAL;

    const handleClick = (event) => {
        event.stopPropagation();

        if (event.delta > 8) return;

        if (Date.now() - swipeRef.current.lastDragAt < 350) {
            return;
        }

        onSelect(index);
    };

    // Smooth active card scale and radial positioning.

    useFrame(({ clock }, delta) => {
        if (!active || !cardRef.current) return;

        const distance = Math.abs(index - activeIndex);

        const targetScale = selected
            ? (isMobile ? 1.22 : 1.35)
            : Math.max(0.66, 0.84 - distance * 0.009);

        const nextScale = THREE.MathUtils.damp(
            cardRef.current.scale.x,
            targetScale,
            8,
            delta
        );

        cardRef.current.scale.setScalar(nextScale);

        const radialX = Math.sin(pose.angle);
        const radialZ = Math.cos(pose.angle);

        // Move active card 0.6 units outward.
        const targetX = pose.position[0] + (
            selected ? radialX * ACTIVE_CARD_FORWARD_OFFSET : 0
        );

        const targetZ = pose.position[2] + (
            selected ? radialZ * ACTIVE_CARD_FORWARD_OFFSET : 0
        );

        const targetY = selected
            ? FOCUS_Y
            : pose.position[1] +
            Math.sin(clock.elapsedTime * 0.42 + index * 0.7) * 0.012;

        cardRef.current.position.x = THREE.MathUtils.damp(
            cardRef.current.position.x,
            targetX,
            8,
            delta
        );

        cardRef.current.position.y = THREE.MathUtils.damp(
            cardRef.current.position.y,
            targetY,
            8,
            delta
        );

        cardRef.current.position.z = THREE.MathUtils.damp(
            cardRef.current.position.z,
            targetZ,
            8,
            delta
        );
    });

    return (
        <group
            ref={cardRef}
            position={pose.position}
            rotation={[0, pose.rotationY, 0]}
            scale={0.78}
        >
            {/* Full solid opaque dark-bronze body */}

            <mesh
                geometry={FRAME_BACKING_GEOMETRY}
                material={BACKING_MATERIAL}
                onClick={handleClick}
                castShadow={false}
                receiveShadow={false}
            />

            {/* Front metallic gold border */}

            <mesh
                geometry={FRAME_RING_GEOMETRY}
                position={[0, 0, FRAME_DEPTH / 2]}
                material={
                    selected
                        ? ACTIVE_FRAME_MATERIAL
                        : GOLD_FRAME_MATERIAL
                }
                onClick={handleClick}
                castShadow={false}
                receiveShadow={false}
            />

            {/* Rear metallic gold border */}

            <mesh
                geometry={FRAME_RING_GEOMETRY}
                position={[0, 0, -FRAME_DEPTH / 2]}
                rotation={[0, Math.PI, 0]}
                material={GOLD_FRAME_MATERIAL}
                onClick={handleClick}
                castShadow={false}
                receiveShadow={false}
            />

            {/* Solid opaque rear photo cover */}

            <mesh
                geometry={FRAME_REAR_PLATE_GEOMETRY}
                position={[0, 0, -0.02]}
                material={REAR_PLATE_MATERIAL}
                renderOrder={1}
            />

            {/* Crisp double-gold active rim */}

            {selected && (
                <mesh
                    geometry={ACTIVE_RIM_GEOMETRY}
                    position={[
                        0,
                        0,
                        FRAME_DEPTH / 2 + 0.012,
                    ]}
                    material={ACTIVE_RIM_MATERIAL}
                />
            )}

            {/* Outward-facing photograph */}

            <mesh
                geometry={PHOTO_GEOMETRY}
                position={[0, 0, PHOTO_Z]}
                material={photoMaterial}
                onClick={handleClick}
            />

            {/* Fine gold inset detail */}

            <mesh position={[0, 0, PHOTO_Z + 0.002]}>
                <planeGeometry
                    args={[
                        PHOTO_WIDTH * 1.012,
                        PHOTO_HEIGHT * 1.012,
                    ]}
                />

                <meshBasicMaterial
                    color={selected ? CHAMPAGNE : GOLD}
                    wireframe
                    transparent
                    opacity={selected ? 0.22 : 0.09}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Front gold corner studs */}

            {[
                [-0.39, 0.50],
                [0.39, 0.50],
                [-0.39, -0.50],
                [0.39, -0.50],
            ].map(([x, y], studIndex) => (
                <mesh
                    key={studIndex}
                    position={[x, y, 0.078]}
                    geometry={STUD_GEOMETRY}
                    material={STUD_MATERIAL}
                />
            ))}

            {/* Rear gold corner studs */}

            {[
                [-0.39, 0.50],
                [0.39, 0.50],
                [-0.39, -0.50],
                [0.39, -0.50],
            ].map(([x, y], studIndex) => (
                <mesh
                    key={`rear-${studIndex}`}
                    position={[x, y, -0.078]}
                    geometry={STUD_GEOMETRY}
                    material={STUD_MATERIAL}
                />
            ))}
        </group>
    );
}

// ======================================================
// OBSIDIAN FLOOR + GOLD RINGS
// ======================================================

function ObsidianFloor() {
    return (
        <group name="obsidian-reflective-floor">
            <mesh
                geometry={FLOOR_GEOMETRY}
                material={FLOOR_MATERIAL}
                position={[0, -2.48, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
            />

            {FLOOR_RING_GEOMETRIES.map((geometry, index) => (
                <mesh
                    key={index}
                    geometry={geometry}
                    material={FLOOR_RING_MATERIAL}
                    position={[
                        0,
                        -2.465 + index * 0.002,
                        0,
                    ]}
                    rotation={[Math.PI / 2, 0, 0]}
                />
            ))}

            <pointLight
                position={[0, -1.65, 2]}
                color="#C5943E"
                intensity={0.3}
                distance={5}
                decay={2}
            />
        </group>
    );
}

// ======================================================
// GOLD FLOOR VEINS
// ======================================================

function createFloorVein(points) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(
            ([x, z]) => new THREE.Vector3(x, -2.465, z)
        )
    );

    return new THREE.TubeGeometry(
        curve,
        40,
        0.007,
        4,
        false
    );
}

const FLOOR_VEINS = [
    createFloorVein([
        [-6, 1.5],
        [-4.4, 0.9],
        [-3.5, 0.1],
        [-2.8, -0.8],
    ]),

    createFloorVein([
        [6, 1.3],
        [4.4, 0.7],
        [3.3, -0.5],
        [2.5, -1.4],
    ]),

    createFloorVein([
        [-4.8, -3.2],
        [-3.5, -3.8],
        [-2.5, -4.7],
    ]),
];

function GoldFloorVeins() {
    return (
        <group>
            {FLOOR_VEINS.map((geometry, index) => (
                <mesh
                    key={index}
                    geometry={geometry}
                    material={FLOOR_VEIN_MATERIAL}
                />
            ))}
        </group>
    );
}

// ======================================================
// GOLD DUST PARTICLES
// Fixed-size GPU buffer.
// ======================================================

function GoldDustParticles({ active, isMobile }) {
    const pointsRef = useRef(null);

    const particleData = useMemo(() => {
        const count = isMobile ? 28 : 48;

        const positions = new Float32Array(count * 3);
        const base = new Float32Array(count * 3);
        const phases = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const offset = i * 3;

            base[offset] = (Math.random() - 0.5) * 6;
            base[offset + 1] = (Math.random() - 0.5) * 5;
            base[offset + 2] = (Math.random() - 0.5) * 6;

            positions[offset] = base[offset];
            positions[offset + 1] = base[offset + 1];
            positions[offset + 2] = base[offset + 2];

            phases[i] = Math.random() * Math.PI * 2;
        }

        const geometry = new THREE.BufferGeometry();

        const attribute = new THREE.BufferAttribute(
            positions,
            3
        );

        attribute.setUsage(THREE.DynamicDrawUsage);
        geometry.setAttribute('position', attribute);

        return {
            geometry,
            base,
            phases,
            count,
        };
    }, [isMobile]);

    useFrame(({ clock }) => {
        if (!active || !pointsRef.current) return;

        const attribute =
            particleData.geometry.getAttribute('position');

        const positions = attribute.array;
        const time = clock.elapsedTime;

        for (let i = 0; i < particleData.count; i++) {
            const offset = i * 3;
            const phase = particleData.phases[i];

            positions[offset] =
                particleData.base[offset] +
                Math.sin(time * 0.22 + phase) * 0.06;

            positions[offset + 1] =
                particleData.base[offset + 1] +
                Math.sin(time * 0.31 + phase) * 0.08;

            positions[offset + 2] =
                particleData.base[offset + 2] +
                Math.cos(time * 0.20 + phase) * 0.06;
        }

        attribute.needsUpdate = true;
    });

    useEffect(() => {
        return () => {
            particleData.geometry.dispose();
        };
    }, [particleData]);

    return (
        <points
            ref={pointsRef}
            geometry={particleData.geometry}
            frustumCulled={false}
        >
            <pointsMaterial
                color={CHAMPAGNE}
                size={isMobile ? 0.024 : 0.033}
                transparent
                opacity={0.68}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                sizeAttenuation
            />
        </points>
    );
}

// ======================================================
// COMPACT ACTIVE MEMORY CAPTION PILL
// No editorial title/subtitle in the 3D scene.
// ======================================================

function MemoryHeroPlaque({
    activeIndex,
    radius,
    isMobile,
}) {
    const counter = String(activeIndex + 1).padStart(2, '0');

    const label = `${counter} / 20 · OUR FOREVER STORY`;

    return (
        <Html
            position={[0, -0.88, radius + 0.55]}
            center
            zIndexRange={[35, 35]}
            style={{
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
            }}
        >
            <div
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 'max-content',
                    maxWidth: '260px',
                    boxSizing: 'border-box',

                    padding: isMobile
                        ? '6px 14px'
                        : '7px 18px',

                    color: '#E8C77E',
                    fontFamily: 'Georgia, serif',
                    fontSize: isMobile ? '10px' : '11px',
                    fontWeight: 500,
                    letterSpacing: '0.13em',
                    textTransform: 'uppercase',

                    background: 'rgba(0,0,0,0.88)',
                    border: '1px solid rgba(200,157,76,0.65)',
                    borderRadius: '3px',

                    boxShadow:
                        '0 4px 18px rgba(0,0,0,0.55), inset 0 0 12px rgba(212,175,55,0.06)',

                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                }}
            >
                {label}
            </div>
        </Html>
    );
}

// ======================================================
// MAIN CHAPTER V — MEMORIES
// ======================================================

export function MemoriesScene({
    chapter,
    active = true,
    isPlaying = false,
}) {
    const [activeIndex, setActiveIndex] = useState(0);

    const {
        camera,
        size,
        gl,
        scene,
    } = useThree();

    const isMobile = size.width < MOBILE_BREAKPOINT;

    const aspect =
        size.width / Math.max(size.height, 1);

    // Responsive spiral dimensions.

    const radius = isMobile
        ? (aspect < 0.50 ? 1.05 : 1.20)
        : (aspect < 1.25 ? 1.85 : 2.15);

    const helixHeight = isMobile ? 3.3 : 3.6;

    const angleStep =
        HELIX_TURNS * Math.PI * 2 / (CARD_COUNT - 1);

    const assets = useHelixTextures(gl, isMobile);

    // Rotation and input references.

    const helixRef = useRef(null);
    const rotationTargetRef = useRef(0);
    const activeIndexRef = useRef(0);
    const draggingRef = useRef(false);
    const rotationVelocityRef = useRef(0);

    const swipeRef = useRef({
        lastDragAt: 0,
    });

    // ==================================================
    // SCENE FOG
    // ==================================================

    useEffect(() => {
        if (!active) return;

        const previousFog = scene.fog;

        scene.fog = new THREE.Fog(
            '#070707',
            7,
            19
        );

        return () => {
            scene.fog = previousFog;
        };
    }, [scene, active]);

    // ==================================================
    // HELIX GEOMETRIES
    // Ribbon radius reduced by 0.35.
    // ==================================================

    const geometrySet = useMemo(
        () => createHelixRibbonSet(
            Math.max(0.3, radius - 0.35),
            helixHeight,
            HELIX_TURNS
        ),
        [radius, helixHeight]
    );

    useEffect(() => {
        return () => {
            geometrySet.main.dispose();
            geometrySet.left.dispose();
            geometrySet.right.dispose();
        };
    }, [geometrySet]);

    // ==================================================
    // CARD POSITIONS
    // ==================================================

    const cardPoses = useMemo(
        () => Array.from(
            { length: CARD_COUNT },
            (_, index) => getHelixPose(
                index,
                radius,
                helixHeight,
                HELIX_TURNS
            )
        ),
        [radius, helixHeight]
    );

    // ==================================================
    // SELECT MEMORY
    // ==================================================

    const selectMemory = (index) => {
        const nextIndex = modulo(index, CARD_COUNT);

        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
    };

    const nextMemory = () => {
        selectMemory(activeIndexRef.current + 1);
    };

    const previousMemory = () => {
        selectMemory(activeIndexRef.current - 1);
    };

    // ==================================================
    // ROTATION TARGET
    // ==================================================

    useEffect(() => {
        if (!active) return;

        rotationTargetRef.current = getNearestTargetRotation(
            activeIndex,
            rotationTargetRef.current,
            angleStep
        );

        activeIndexRef.current = activeIndex;
    }, [active, activeIndex, angleStep]);

    // ==================================================
    // RESPONSIVE CAMERA
    // ==================================================

    useEffect(() => {
        if (!active) return;

        if (camera.isPerspectiveCamera) {
            camera.position.set(
                0,
                isMobile ? 0.35 : 0.4,
                isMobile
                    ? (aspect < 0.48 ? 11.0 : 10.0)
                    : 9.6
            );

            camera.fov = isMobile
                ? (aspect < 0.48 ? 48 : 45)
                : (aspect < 1.25 ? 45 : 42);
        }

        camera.lookAt(0, 0.4, 0);
        camera.updateProjectionMatrix();
    }, [
        active,
        camera,
        isMobile,
        aspect,
        size.width,
        size.height,
    ]);

    // ==================================================
    // POINTER DRAG + TOUCH + WHEEL
    // ==================================================

    useEffect(() => {
        if (!active) return;

        const canvas = gl.domElement;

        const previousTouchAction =
            canvas.style.touchAction;

        canvas.style.touchAction = 'none';

        let pointer = null;
        let wheelAccumulator = 0;

        const handlePointerDown = (event) => {
            if (
                event.pointerType === 'mouse' &&
                event.button !== 0
            ) {
                return;
            }

            event.preventDefault();

            pointer = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                startX: event.clientX,
                startY: event.clientY,
                moved: false,
            };

            rotationVelocityRef.current = 0;
            draggingRef.current = true;
        };

        const handlePointerMove = (event) => {
            if (
                !pointer ||
                event.pointerId !== pointer.id
            ) {
                return;
            }

            const dx = event.clientX - pointer.x;
            const dy = event.clientY - pointer.y;

            pointer.x = event.clientX;
            pointer.y = event.clientY;

            const totalMovement =
                Math.abs(event.clientX - pointer.startX) +
                Math.abs(event.clientY - pointer.startY);

            if (totalMovement > 8) {
                pointer.moved = true;

                swipeRef.current.lastDragAt = Date.now();
            }

            if (pointer.moved) {
                const rotationDelta =
                    (dx + dy * 0.15) * 0.006;

                rotationTargetRef.current += rotationDelta;
                rotationVelocityRef.current = rotationDelta;
            }
        };

        const handlePointerUp = (event) => {
            if (
                !pointer ||
                pointer.id !== event.pointerId
            ) {
                pointer = null;
                draggingRef.current = false;
                return;
            }

            const wasDrag = pointer.moved;

            pointer = null;
            draggingRef.current = false;

            if (!wasDrag) return;

            // Small inertial impulse before snapping.
            rotationTargetRef.current +=
                rotationVelocityRef.current * 3.2;

            const rawIndex = Math.round(
                -rotationTargetRef.current / angleStep
            );

            const nextIndex = modulo(rawIndex, CARD_COUNT);

            activeIndexRef.current = nextIndex;

            rotationTargetRef.current = getNearestTargetRotation(
                nextIndex,
                rotationTargetRef.current,
                angleStep
            );

            rotationVelocityRef.current = 0;

            setActiveIndex(nextIndex);
            swipeRef.current.lastDragAt = Date.now();
        };

        const handlePointerCancel = () => {
            pointer = null;
            draggingRef.current = false;
            rotationVelocityRef.current = 0;
        };

        const handleWheel = (event) => {
            event.preventDefault();

            wheelAccumulator += event.deltaY;

            const threshold = 45;

            if (Math.abs(wheelAccumulator) < threshold) {
                return;
            }

            const steps = Math.min(
                3,
                Math.floor(
                    Math.abs(wheelAccumulator) / threshold
                )
            );

            const direction =
                wheelAccumulator > 0 ? 1 : -1;

            wheelAccumulator %= threshold;

            const nextIndex = modulo(
                activeIndexRef.current + direction * steps,
                CARD_COUNT
            );

            activeIndexRef.current = nextIndex;
            setActiveIndex(nextIndex);
        };

        canvas.addEventListener(
            'pointerdown',
            handlePointerDown,
            { passive: false }
        );

        window.addEventListener(
            'pointermove',
            handlePointerMove,
            { passive: true }
        );

        window.addEventListener(
            'pointerup',
            handlePointerUp,
            { passive: true }
        );

        window.addEventListener(
            'pointercancel',
            handlePointerCancel,
            { passive: true }
        );

        canvas.addEventListener(
            'wheel',
            handleWheel,
            { passive: false }
        );

        return () => {
            canvas.removeEventListener(
                'pointerdown',
                handlePointerDown
            );

            window.removeEventListener(
                'pointermove',
                handlePointerMove
            );

            window.removeEventListener(
                'pointerup',
                handlePointerUp
            );

            window.removeEventListener(
                'pointercancel',
                handlePointerCancel
            );

            canvas.removeEventListener(
                'wheel',
                handleWheel
            );

            canvas.style.touchAction = previousTouchAction;

            draggingRef.current = false;
            rotationVelocityRef.current = 0;
        };
    }, [active, gl, angleStep]);

    // ==================================================
    // HELIX ROTATION ANIMATION
    // ==================================================

    useFrame((_, delta) => {
        if (!active || !helixRef.current) return;

        if (isPlaying && !draggingRef.current) {
            rotationTargetRef.current -= delta * 0.12;

            const nearestIndex = modulo(
                Math.round(
                    -rotationTargetRef.current / angleStep
                ),
                CARD_COUNT
            );

            if (nearestIndex !== activeIndexRef.current) {
                activeIndexRef.current = nearestIndex;
                setActiveIndex(nearestIndex);
            }
        }

        const damping = draggingRef.current ? 15 : 6.5;

        helixRef.current.rotation.y = THREE.MathUtils.damp(
            helixRef.current.rotation.y,
            rotationTargetRef.current,
            damping,
            delta
        );
    });

    // ==================================================
    // MAIN SCENE
    // Header is deliberately rendered only in Experience.jsx.
    // ==================================================

    return (
        <group
            name={`scene-${chapter?.id ?? 'memories'}`}
            visible={active}
            dispose={null}
        >
            {/* Floor fog */}

            <fog
                attach="fog"
                args={['#070707', 7, 19]}
            />

            {/* Cinematic lighting */}

            <ambientLight intensity={0.42} />

            <pointLight
                position={[0, 3.5, 3]}
                color="#E8C77E"
                intensity={0.9}
                distance={10}
                decay={2}
            />

            <pointLight
                position={[-3, 1.5, -2]}
                color="#A77A39"
                intensity={0.28}
                distance={7}
                decay={2}
            />

            <pointLight
                position={[3, 1.5, -2]}
                color={GOLD}
                intensity={0.30}
                distance={7}
                decay={2}
            />

            {/* Obsidian floor */}

            <ObsidianFloor />
            <GoldFloorVeins />

            {/* Golden spiral */}

            <group
                ref={helixRef}
                name="ascending-golden-memory-spiral"
            >
                <AscendingGoldenHelix
                    geometrySet={geometrySet}
                />

                {/* All 20 photo frames */}

                {MEMORY_ITEMS.map((memory, index) => (
                    <HelixMemoryCard
                        key={memory.id}
                        memory={memory}
                        index={index}
                        pose={cardPoses[index]}
                        activeIndex={activeIndex}
                        assets={assets}
                        active={active}
                        isMobile={isMobile}
                        onSelect={selectMemory}
                        swipeRef={swipeRef}
                    />
                ))}
            </group>

            {/* 2025 bottom-left / 2026 top-right */}

            <HelixYearMarkers
                radius={radius}
                height={helixHeight}
                isMobile={isMobile}
            />

            {/* Active photo warm spotlight */}

            <pointLight
                position={[
                    0,
                    FOCUS_Y + 1.15,
                    radius + 1.35,
                ]}
                color="#F2D49B"
                intensity={0.85}
                distance={4.8}
                decay={2}
            />

            {/* Compact caption badge */}

            {active && (
                <MemoryHeroPlaque
                    activeIndex={activeIndex}
                    radius={radius}
                    isMobile={isMobile}
                />
            )}

            {/* Gold dust particles */}

            <GoldDustParticles
                active={active}
                isMobile={isMobile}
            />
        </group>
    );
}

export default MemoriesScene;
