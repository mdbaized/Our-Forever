
import { useEffect, useMemo, useRef, useState } from 'react';
import { Html, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

import { anniversaryData } from '../../data/anniversaryData';

// ======================================================
// CONFIGURATION
// ======================================================

const GOLD = '#D4AF37';
const CHAMPAGNE = '#E8C77E';
const WARM_GOLD = '#F0D49A';

const CARD_COUNT = 8;
const MOBILE_BREAKPOINT = 768;

const PHOTO_WIDTH = 1.08;
const PHOTO_HEIGHT = 1.42;

const FRAME_WIDTH = 1.24;
const FRAME_HEIGHT = 1.60;

const CARD_FRAME_GEOMETRY = new THREE.BoxGeometry(
    FRAME_WIDTH,
    FRAME_HEIGHT,
    0.12
);

const CARD_PHOTO_GEOMETRY = new THREE.PlaneGeometry(
    PHOTO_WIDTH,
    PHOTO_HEIGHT
);

const ACTIVE_GLOW_GEOMETRY = new THREE.PlaneGeometry(
    1.38,
    1.76
);

const CAPTION_OUTER_GEOMETRY = new THREE.BoxGeometry(
    1.76,
    0.46,
    0.06
);

const CAPTION_INNER_GEOMETRY = new THREE.BoxGeometry(
    1.68,
    0.38,
    0.035
);

// ======================================================
// MEMORY DATA
// Always create exactly 8 carousel slots.
// Cycle available images when fewer than 8 exist.
// ======================================================

function isPlaceholder(value) {
    return (
        !value ||
        (
            typeof value === 'string' &&
            (
                value.startsWith('[') ||
                value.toLowerCase().includes('placeholder')
            )
        )
    );
}

function isValidImage(path) {
    return (
        typeof path === 'string' &&
        path.trim().length > 0 &&
        path.startsWith('/') &&
        !path.toLowerCase().includes('placeholder')
    );
}

const SOURCE_MEMORIES = Array.isArray(anniversaryData.memories)
    ? anniversaryData.memories
    : [];

const VALID_MEMORIES = SOURCE_MEMORIES.filter(
    (memory) => isValidImage(memory?.image)
);

const MEMORY_ITEMS = Array.from(
    { length: CARD_COUNT },
    (_, index) => {
        const source = VALID_MEMORIES.length
            ? VALID_MEMORIES[index % VALID_MEMORIES.length]
            : SOURCE_MEMORIES[index] ?? null;

        return {
            id: `carousel-memory-${index + 1}`,
            image: isValidImage(source?.image)
                ? source.image
                : null,

            caption: isPlaceholder(source?.caption)
                ? `OUR MEMORY ${String(index + 1).padStart(2, '0')}`
                : source.caption,

            date: isPlaceholder(source?.date)
                ? 'A MOMENT TO REMEMBER'
                : source.date,
        };
    }
);

const MEMORY_IMAGE_PATHS = [
    ...new Set(
        MEMORY_ITEMS
            .map((memory) => memory.image)
            .filter(Boolean)
    ),
];

// ======================================================
// SHARED MATERIALS
// ======================================================

const FRAME_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#A9823E',
    metalness: 0.85,
    roughness: 0.22,
    emissive: '#50340C',
    emissiveIntensity: 0.28,
});

const ACTIVE_FRAME_MATERIAL = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.85,
    roughness: 0.22,
    emissive: '#A87819',
    emissiveIntensity: 0.55,
});

const CARD_FALLBACK_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#352713',
    metalness: 0.45,
    roughness: 0.38,
    emissive: '#1A1005',
    emissiveIntensity: 0.35,
});

const ACTIVE_GLOW_MATERIAL = new THREE.MeshBasicMaterial({
    color: GOLD,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
});

const PHOTO_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#FFFFFF',
    side: THREE.DoubleSide,
    toneMapped: false,
});

const CAPTION_GOLD_MATERIAL = new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.92,
    roughness: 0.22,
    emissive: '#704C12',
    emissiveIntensity: 0.25,
});

const CAPTION_DARK_MATERIAL = new THREE.MeshStandardMaterial({
    color: '#100D09',
    metalness: 0.65,
    roughness: 0.28,
});

const GOLD_TRAIL_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#E5B95C',
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
});

const FLOOR_VEIN_MATERIAL = new THREE.MeshBasicMaterial({
    color: '#8C692F',
    transparent: true,
    opacity: 0.32,
});

// ======================================================
// FALLBACK MEMORY TEXTURE
// Display decorative artwork instead of an empty black
// frame while an image is missing or loading.
// ======================================================

function createFallbackTexture(gl) {
    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 672;

    const ctx = canvas.getContext('2d');

    const background = ctx.createLinearGradient(
        0,
        0,
        512,
        672
    );

    background.addColorStop(0, '#292014');
    background.addColorStop(0.55, '#100D09');
    background.addColorStop(1, '#21180B');

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, 672);

    const glow = ctx.createRadialGradient(
        256,
        300,
        20,
        256,
        300,
        270
    );

    glow.addColorStop(0, 'rgba(212,175,55,0.22)');
    glow.addColorStop(1, 'rgba(212,175,55,0)');

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 672);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 464, 624);

    ctx.strokeStyle = 'rgba(232,199,126,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 38, 436, 596);

    ctx.beginPath();
    ctx.arc(256, 300, 92, 0, Math.PI * 2);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 300, 70, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232,199,126,0.45)';
    ctx.stroke();

    ctx.fillStyle = '#E8C77E';
    ctx.textAlign = 'center';
    ctx.font = 'italic 48px Georgia';
    ctx.fillText('Our', 256, 285);
    ctx.fillText('Forever', 256, 340);

    ctx.font = '22px Georgia';
    ctx.fillStyle = '#B99752';
    ctx.fillText('A MEMORY TO TREASURE', 256, 545);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(
        4,
        gl.capabilities.getMaxAnisotropy()
    );

    texture.needsUpdate = true;

    return texture;
}

// ======================================================
// CENTRAL MEMORY TEXTURE LOADER
// Loads each unique photo once and shares its texture
// between the corresponding frame and active display.
// ======================================================

function useMemoryTextures() {
    const { gl } = useThree();

    const [textures, setTextures] = useState({});

    useEffect(() => {
        let cancelled = false;

        const loader = new THREE.TextureLoader();
        const loadedTextures = [];

        const fallbackTexture = createFallbackTexture(gl);

        setTextures({
            __fallback__: fallbackTexture,
        });

        MEMORY_IMAGE_PATHS.forEach((path) => {
            loader.load(
                path,
                (texture) => {
                    if (cancelled) {
                        texture.dispose();
                        return;
                    }

                    texture.colorSpace = THREE.SRGBColorSpace;

                    texture.anisotropy = Math.min(
                        4,
                        gl.capabilities.getMaxAnisotropy()
                    );

                    // Cover-crop the image to the portrait frame.
                    const imageAspect =
                        texture.image.width / texture.image.height;

                    const frameAspect =
                        PHOTO_WIDTH / PHOTO_HEIGHT;

                    if (imageAspect > frameAspect) {
                        const repeatX = frameAspect / imageAspect;

                        texture.repeat.set(repeatX, 1);
                        texture.offset.set(
                            (1 - repeatX) / 2,
                            0
                        );
                    } else {
                        const repeatY = imageAspect / frameAspect;

                        texture.repeat.set(1, repeatY);
                        texture.offset.set(
                            0,
                            (1 - repeatY) / 2
                        );
                    }

                    texture.minFilter =
                        THREE.LinearMipmapLinearFilter;

                    texture.magFilter = THREE.LinearFilter;
                    texture.generateMipmaps = true;
                    texture.needsUpdate = true;

                    loadedTextures.push(texture);

                    setTextures((previous) => ({
                        ...previous,
                        [path]: texture,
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

            loadedTextures.forEach((texture) => {
                texture.dispose();
            });

            fallbackTexture.dispose();
        };
    }, [gl]);

    return textures;
}

// ======================================================
// CAROUSEL GEOMETRY HELPERS
// ======================================================

function getWrappedOffset(index, activeIndex) {
    let difference = index - activeIndex;

    if (difference >= CARD_COUNT / 2) {
        difference -= CARD_COUNT;
    }

    if (difference < -CARD_COUNT / 2) {
        difference += CARD_COUNT;
    }

    return difference;
}

// ======================================================
// CURVED GOLDEN SPLINE TRAILS
// Static geometries: no per-frame buffer resizing.
// ======================================================

function createCarouselTrail(radius, angleStep, heightOffset) {
    const points = [];

    const start = -3.65;
    const end = 3.65;
    const segmentCount = 52;

    for (let i = 0; i <= segmentCount; i++) {
        const t = i / segmentCount;

        const angle = start + (end - start) * t;

        points.push(
            new THREE.Vector3(
                radius * Math.sin(angle * angleStep),
                0.43 + heightOffset,
                radius * (
                    Math.cos(angle * angleStep) - 1
                ) - 0.17
            )
        );
    }

    const curve = new THREE.CatmullRomCurve3(points);

    return new THREE.TubeGeometry(
        curve,
        72,
        0.009,
        5,
        false
    );
}

function CarouselGoldenTrails({
    radius,
    angleStep,
}) {
    const geometries = useMemo(() => {
        return [
            createCarouselTrail(
                radius,
                angleStep,
                0
            ),
            createCarouselTrail(
                radius,
                angleStep,
                -0.09
            ),
        ];
    }, [radius, angleStep]);

    useEffect(() => {
        return () => {
            geometries.forEach((geometry) => {
                geometry.dispose();
            });
        };
    }, [geometries]);

    return (
        <group>
            {geometries.map((geometry, index) => (
                <mesh
                    key={index}
                    geometry={geometry}
                    material={GOLD_TRAIL_MATERIAL}
                />
            ))}
        </group>
    );
}

// ======================================================
// OBISIDIAN FLOOR VEIN GEOMETRY
// ======================================================

function createFloorVein(points) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(
            ([x, z]) => new THREE.Vector3(x, -1.675, z)
        )
    );

    return new THREE.TubeGeometry(
        curve,
        40,
        0.008,
        4,
        false
    );
}

const FLOOR_VEINS = [
    createFloorVein([
        [-6.0, 2.0],
        [-4.5, 1.4],
        [-3.4, 0.6],
        [-2.3, -0.7],
    ]),

    createFloorVein([
        [6.0, 1.4],
        [4.4, 0.8],
        [3.2, -0.4],
        [2.2, -1.4],
    ]),

    createFloorVein([
        [-5.0, -3.0],
        [-3.8, -3.8],
        [-2.8, -5.0],
    ]),
];

// ======================================================
// GLOSSY FLOOR
// ======================================================

function ObsidianFloor() {
    return (
        <group name="glossy-obsidian-floor">
            <mesh
                position={[0, -1.68, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[22, 20]} />

                <meshStandardMaterial
                    color="#080808"
                    metalness={0.88}
                    roughness={0.18}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {FLOOR_VEINS.map((geometry, index) => (
                <mesh
                    key={index}
                    geometry={geometry}
                    material={FLOOR_VEIN_MATERIAL}
                />
            ))}

            <mesh position={[0, -1.665, -0.3]}>
                <circleGeometry args={[4.8, 48]} />

                <meshBasicMaterial
                    color="#B68B3C"
                    transparent
                    opacity={0.025}
                    depthWrite={false}
                />
            </mesh>
        </group>
    );
}

// ======================================================
// INDIVIDUAL CURVED MEMORY CARD
// Every card keeps its own texture.
// ======================================================

function MemoryCard({
    memory,
    index,
    activeIndex,
    textures,
    active,
    radius,
    angleStep,
    isMobile,
    onSelect,
    swipeRef,
}) {
    const cardRef = useRef(null);

    const targetPosition = useRef(
        new THREE.Vector3()
    );

    const texture =
        textures[memory.image] ??
        textures.__fallback__ ??
        null;

    const selected = index === activeIndex;

    useFrame((_, delta) => {
        if (!active || !cardRef.current) return;

        const difference = getWrappedOffset(
            index,
            activeIndex
        );

        const distance = Math.abs(difference);

        const angle = difference * angleStep;

        const targetX =
            radius * Math.sin(angle);

        const targetY =
            0.43 - distance * 0.025;

        const targetZ =
            radius * (Math.cos(angle) - 1);

        targetPosition.current.set(
            targetX,
            targetY,
            targetZ
        );

        const positionAlpha = 1 - Math.exp(
            -delta * 8
        );

        cardRef.current.position.lerp(
            targetPosition.current,
            positionAlpha
        );

        const targetScale = selected
            ? (isMobile ? 1.18 : 1.25)
            : Math.max(
                isMobile ? 0.62 : 0.70,
                0.94 - distance * 0.055
            );

        const currentScale = cardRef.current.scale.x;

        const nextScale = THREE.MathUtils.damp(
            currentScale,
            targetScale,
            8,
            delta
        );

        cardRef.current.scale.setScalar(nextScale);

        const targetYaw = -angle * 0.78;

        cardRef.current.rotation.y =
            THREE.MathUtils.damp(
                cardRef.current.rotation.y,
                targetYaw,
                8,
                delta
            );

        const targetRoll = -angle * 0.025;

        cardRef.current.rotation.z =
            THREE.MathUtils.damp(
                cardRef.current.rotation.z,
                targetRoll,
                7,
                delta
            );
    });

    const handleCardClick = (event) => {
        event.stopPropagation();

        // Prevent a drag gesture from being interpreted as a tap.
        if (
            swipeRef.current &&
            Date.now() - swipeRef.current.lastSwipeAt < 350
        ) {
            return;
        }

        onSelect(index);
    };

    return (
        <group
            ref={cardRef}
            position={[
                0,
                0.43,
                -0.8,
            ]}
            scale={0.7}
        >
            {/* Active soft golden glow */}

            {selected && (
                <mesh
                    geometry={ACTIVE_GLOW_GEOMETRY}
                    position={[0, 0, -0.075]}
                    material={ACTIVE_GLOW_MATERIAL}
                />
            )}

            {/* Metallic gold frame */}

            <mesh
                geometry={CARD_FRAME_GEOMETRY}
                material={
                    selected
                        ? ACTIVE_FRAME_MATERIAL
                        : FRAME_MATERIAL
                }
                onClick={handleCardClick}
                castShadow={false}
                receiveShadow={false}
            />

            {/* Individual portrait photograph */}

            <mesh
                geometry={CARD_PHOTO_GEOMETRY}
                position={[0, 0, 0.067]}
                onClick={handleCardClick}
            >
                {texture ? (
                    <meshBasicMaterial
                        map={texture}
                        toneMapped={false}
                        side={THREE.DoubleSide}
                    />
                ) : (
                    <primitive
                        object={CARD_FALLBACK_MATERIAL}
                        attach="material"
                    />
                )}
            </mesh>

            {/* Small gold inner frame detail */}

            <mesh
                position={[0, 0, 0.063]}
                scale={[1.025, 1.025, 1]}
            >
                <planeGeometry
                    args={[
                        PHOTO_WIDTH,
                        PHOTO_HEIGHT,
                    ]}
                />

                <meshBasicMaterial
                    color={CHAMPAGNE}
                    wireframe
                    transparent
                    opacity={0.12}
                    depthWrite={false}
                />
            </mesh>

            {/* Active caption and date plate */}

            {selected && (
                <group position={[0, 0, 0.09]}>
                    <mesh
                        geometry={CAPTION_OUTER_GEOMETRY}
                        position={[0, -1.03, 0]}
                        material={CAPTION_GOLD_MATERIAL}
                    />

                    <mesh
                        geometry={CAPTION_INNER_GEOMETRY}
                        position={[0, -1.03, 0.038]}
                        material={CAPTION_DARK_MATERIAL}
                    />

                    <Text
                        position={[0, -0.975, 0.065]}
                        fontSize={0.092}
                        color={WARM_GOLD}
                        maxWidth={1.56}
                        anchorX="center"
                        anchorY="middle"
                        textAlign="center"
                    >
                        {memory.caption}
                    </Text>

                    <Text
                        position={[0, -1.14, 0.065]}
                        fontSize={0.072}
                        color="#C4A875"
                        anchorX="center"
                        anchorY="middle"
                        letterSpacing={0.08}
                    >
                        {memory.date}
                    </Text>
                </group>
            )}

            {/* Soft overhead light for active card */}

            {selected && (
                <pointLight
                    position={[0, 1.3, 1.7]}
                    color="#F3D69B"
                    intensity={0.8}
                    distance={3.4}
                    decay={2}
                />
            )}
        </group>
    );
}

// ======================================================
// INTERACTIVE TIMELINE
// Three year milestones + eight memory progress dots.
// ======================================================

const TIMELINE_YEARS = [
    '2024',
    '2025',
    '2026',
];

function findYearTarget(memories, year) {
    const index = memories.findIndex((memory) => {
        return String(memory.date).includes(year);
    });

    return index >= 0 ? index : 0;
}

function MemoryTimeline({
    activeIndex,
    memories,
    onSelect,
    isMobile,
}) {
    const activeYear = memories[activeIndex]?.date?.match(
        /\b20\d{2}\b/
    )?.[0];

    return (
        <Html
            fullscreen
            zIndexRange={[30, 30]}
            style={{
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    left: '12px',
                    right: '12px',
                    bottom: isMobile
                        ? 'calc(92px + env(safe-area-inset-bottom))'
                        : 'calc(92px + env(safe-area-inset-bottom))',

                    maxWidth: '540px',
                    margin: '0 auto',

                    padding: isMobile
                        ? '10px 14px'
                        : '12px 22px',

                    border: '1px solid rgba(212,175,55,0.48)',
                    borderRadius: '15px',

                    background:
                        'linear-gradient(120deg, rgba(10,9,8,0.94), rgba(25,19,10,0.94), rgba(8,8,9,0.96))',

                    boxShadow:
                        '0 8px 28px rgba(0,0,0,0.45), inset 0 0 20px rgba(212,175,55,0.045)',

                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',

                    pointerEvents: 'auto',
                    boxSizing: 'border-box',
                    color: '#E8C77E',
                }}
            >
                {/* Year milestone buttons */}

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        marginBottom: '12px',
                    }}
                >
                    {TIMELINE_YEARS.map((year) => {
                        const targetIndex = findYearTarget(
                            memories,
                            year
                        );

                        const isSelected = activeYear === year;

                        return (
                            <button
                                key={year}
                                type="button"
                                onClick={() => onSelect(targetIndex)}
                                aria-label={`Jump to ${year} memories`}
                                aria-pressed={isSelected}
                                style={{
                                    flex: 1,
                                    minWidth: 0,
                                    padding: '6px 4px',

                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '5px',

                                    border: 'none',
                                    background: 'transparent',
                                    color: isSelected
                                        ? '#F4DBA3'
                                        : '#A99265',

                                    cursor: 'pointer',
                                    fontFamily: 'Georgia, serif',
                                    fontSize: isMobile ? '12px' : '14px',
                                    letterSpacing: '0.16em',
                                    textShadow: isSelected
                                        ? '0 0 12px rgba(212,175,55,0.5)'
                                        : 'none',
                                }}
                            >
                                <span
                                    style={{
                                        width: '7px',
                                        height: '7px',
                                        borderRadius: '50%',
                                        background: isSelected
                                            ? '#F4D28A'
                                            : '#80622E',

                                        boxShadow: isSelected
                                            ? '0 0 12px #D4AF37'
                                            : 'none',
                                    }}
                                />

                                {year}
                            </button>
                        );
                    })}
                </div>

                {/* Eight-card progress timeline */}

                <div
                    style={{
                        position: 'relative',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '4px 5px 2px',
                    }}
                >
                    {/* Connecting line */}

                    <div
                        style={{
                            position: 'absolute',
                            left: '7px',
                            right: '7px',
                            top: '50%',
                            height: '1px',
                            transform: 'translateY(-50%)',
                            background:
                                'linear-gradient(90deg, rgba(212,175,55,0.2), rgba(212,175,55,0.75), rgba(212,175,55,0.2))',
                            pointerEvents: 'none',
                        }}
                    />

                    {memories.map((memory, index) => {
                        const selected = index === activeIndex;

                        return (
                            <button
                                key={memory.id}
                                type="button"
                                onClick={() => onSelect(index)}
                                aria-label={`Select memory ${index + 1}: ${memory.caption}`}
                                aria-pressed={selected}
                                style={{
                                    position: 'relative',
                                    zIndex: 1,

                                    width: isMobile ? '19px' : '23px',
                                    height: isMobile ? '19px' : '23px',

                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',

                                    border: 'none',
                                    borderRadius: '50%',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    padding: 0,
                                }}
                            >
                                <span
                                    style={{
                                        width: selected ? '11px' : '6px',
                                        height: selected ? '11px' : '6px',
                                        display: 'block',
                                        borderRadius: '50%',

                                        background: selected
                                            ? '#F4D28A'
                                            : '#92703A',

                                        border: selected
                                            ? '1px solid #FFF0C5'
                                            : '1px solid rgba(232,199,126,0.35)',

                                        boxShadow: selected
                                            ? '0 0 11px 3px rgba(212,175,55,0.55)'
                                            : 'none',

                                        transition:
                                            'all 220ms ease',
                                    }}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>
        </Html>
    );
}

// ======================================================
// MAIN LOVE STORY / OUR MEMORIES SCENE
// ======================================================

export function LoveStoryScene({
    chapter,
    active = true,
}) {
    const [activeIndex, setActiveIndex] = useState(0);

    const { camera, size, gl } = useThree();

    const isMobile = size.width < MOBILE_BREAKPOINT;

    const aspect =
        size.width / Math.max(size.height, 1);

    // Responsive carousel parameters.

    const radius = isMobile
        ? (aspect < 0.52 ? 2.25 : 2.45)
        : (aspect < 1.3 ? 3.15 : 3.65);

    const angleStep = isMobile
        ? 0.34
        : 0.34;

    // Load unique image textures once.
    const textures = useMemoryTextures();

    const swipeRef = useRef({
        lastSwipeAt: 0,
    });

    const selectedMemory = MEMORY_ITEMS[activeIndex];

    // ==================================================
    // CAROUSEL SELECTION
    // ==================================================

    const selectMemory = (index) => {
        setActiveIndex(
            (index + CARD_COUNT) % CARD_COUNT
        );
    };

    const nextMemory = () => {
        setActiveIndex((previous) => (
            (previous + 1) % CARD_COUNT
        ));
    };

    const previousMemory = () => {
        setActiveIndex((previous) => (
            (previous - 1 + CARD_COUNT) % CARD_COUNT
        ));
    };

    // ==================================================
    // RESPONSIVE CAMERA FRAMING
    // ==================================================

    useEffect(() => {
        if (!active) return;

        camera.position.set(
            0,
            isMobile ? 0.35 : 0.42,
            isMobile ? 9.2 : 9.8
        );

        if (camera.isPerspectiveCamera) {
            camera.fov = isMobile ? 48 : 44;
        }

        camera.lookAt(
            0,
            0.32,
            -0.42
        );

        camera.updateProjectionMatrix();
    }, [
        active,
        isMobile,
        camera,
        size.width,
        size.height,
    ]);

    // ==================================================
    // CANVAS-WIDE POINTER SWIPE
    //
    // Swipe left  = next memory
    // Swipe right = previous memory
    //
    // No dynamic GPU buffers are used.
    // ==================================================

    useEffect(() => {
        if (!active) return;

        const canvas = gl.domElement;

        const previousTouchAction =
            canvas.style.touchAction;

        canvas.style.touchAction = 'pan-y';

        let pointerStart = null;

        const handlePointerDown = (event) => {
            if (
                event.pointerType === 'mouse' &&
                event.button !== 0
            ) {
                return;
            }

            pointerStart = {
                x: event.clientX,
                y: event.clientY,
                pointerId: event.pointerId,
            };
        };

        const handlePointerUp = (event) => {
            if (
                !pointerStart ||
                pointerStart.pointerId !== event.pointerId
            ) {
                pointerStart = null;
                return;
            }

            const deltaX =
                event.clientX - pointerStart.x;

            const deltaY =
                event.clientY - pointerStart.y;

            pointerStart = null;

            const horizontalSwipe =
                Math.abs(deltaX) > 48 &&
                Math.abs(deltaX) > Math.abs(deltaY) * 1.25;

            if (!horizontalSwipe) return;

            swipeRef.current.lastSwipeAt = Date.now();

            if (deltaX < 0) {
                nextMemory();
            } else {
                previousMemory();
            }
        };

        const handlePointerCancel = () => {
            pointerStart = null;
        };

        canvas.addEventListener(
            'pointerdown',
            handlePointerDown,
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

        return () => {
            canvas.removeEventListener(
                'pointerdown',
                handlePointerDown
            );

            window.removeEventListener(
                'pointerup',
                handlePointerUp
            );

            window.removeEventListener(
                'pointercancel',
                handlePointerCancel
            );

            canvas.style.touchAction =
                previousTouchAction;
        };
    }, [active, gl]);

    // ==================================================
    // MAIN SCENE
    // ==================================================

    return (
        <group
            name={`scene-${chapter?.id ?? 'love-story'}`}
            visible={active}
            dispose={null}
        >
            {/* ==========================================
                LUXURY AMBIENT LIGHTING
            ========================================== */}

            <ambientLight intensity={0.48} />

            <pointLight
                position={[0, 3.5, 3]}
                color="#E8C77E"
                intensity={1.05}
                distance={10}
                decay={2}
            />

            <pointLight
                position={[-4, 1.8, -3]}
                color="#A77A39"
                intensity={0.35}
                distance={7}
                decay={2}
            />

            <pointLight
                position={[4, 2.1, -3]}
                color="#D4AF37"
                intensity={0.4}
                distance={7}
                decay={2}
            />

            {/* ==========================================
                EXISTING CHAPTER HEADER
                Keep the exact original text.
            ========================================== */}

            <group name="chapter-four-title">
                <Text
                    position={[0, 2.48, -0.5]}
                    fontSize={isMobile ? 0.28 : 0.34}
                    color={CHAMPAGNE}
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0.16}
                >
                    OUR MEMORIES
                </Text>

                <mesh position={[0, 2.24, -0.49]}>
                    <boxGeometry args={[0.82, 0.012, 0.008]} />

                    <meshBasicMaterial color={GOLD} />
                </mesh>

                <Text
                    position={[0, 2.04, -0.5]}
                    fontSize={isMobile ? 0.085 : 0.115}
                    color="#C7AE7A"
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0.2}
                >
                    EVERY MOMENT LED US HERE
                </Text>
            </group>

            {/* ==========================================
                GLOSSY OBSIDIAN FLOOR
            ========================================== */}

            <ObsidianFloor />

            {/* ==========================================
                CURVED GOLDEN LIGHT TRAILS
            ========================================== */}

            <CarouselGoldenTrails
                radius={radius}
                angleStep={angleStep}
            />

            {/* ==========================================
                8-CARD CURVED MEMORY CAROUSEL
            ========================================== */}

            <group name="curved-golden-memory-carousel">
                {MEMORY_ITEMS.map((memory, index) => (
                    <MemoryCard
                        key={memory.id}
                        memory={memory}
                        index={index}
                        activeIndex={activeIndex}
                        textures={textures}
                        active={active}
                        radius={radius}
                        angleStep={angleStep}
                        isMobile={isMobile}
                        onSelect={selectMemory}
                        swipeRef={swipeRef}
                    />
                ))}
            </group>

            {/* ==========================================
                CENTER SPOTLIGHT AMBIENCE
            ========================================== */}

            <pointLight
                position={[0, 2.3, 2.1]}
                color="#F1D39B"
                intensity={0.62}
                distance={5}
                decay={2}
            />

            {/* ==========================================
                INTERACTIVE YEAR + MEMORY TIMELINE
                Above the existing ControlPanel.
            ========================================== */}

            {active && (
                <MemoryTimeline
                    activeIndex={activeIndex}
                    memories={MEMORY_ITEMS}
                    onSelect={selectMemory}
                    isMobile={isMobile}
                />
            )}
        </group>
    );
}

export default LoveStoryScene;
