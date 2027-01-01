import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    useFrame,
    useThree,
} from '@react-three/fiber';

import * as THREE from 'three';

import { welcomeData } from '../../data/welcomeData';
import { useExperienceStore } from '../../store/experienceStore';

// ======================================================
// PHOTO SAMPLING CONFIGURATION
// ======================================================

const SAMPLE_WIDTH = 300;
const SAMPLE_HEIGHT = 360;

const GOLD_COLORS = {
    champagne: new THREE.Color('#FFF0C2'),
    gold: new THREE.Color('#E8C77E'),
    amber: new THREE.Color('#C6A15B'),
};

const clamp = THREE.MathUtils.clamp;

// ======================================================
// IMAGE / FALLBACK CANVAS
// SOURCE PHOTO IS USED ONLY FOR PIXEL SAMPLING
// ======================================================

function createPortraitCanvas(image = null) {
    const canvas = document.createElement('canvas');

    canvas.width = SAMPLE_WIDTH;
    canvas.height = SAMPLE_HEIGHT;

    const context = canvas.getContext('2d', {
        willReadFrequently: true,
    });

    if (!context) {
        throw new Error('Canvas 2D context is unavailable.');
    }

    context.clearRect(
        0,
        0,
        SAMPLE_WIDTH,
        SAMPLE_HEIGHT
    );

    if (image) {
        const imageWidth = image.naturalWidth;
        const imageHeight = image.naturalHeight;

        const padding = 3;

        const maxWidth = SAMPLE_WIDTH - padding * 2;
        const maxHeight = SAMPLE_HEIGHT - padding * 2;

        const scale = Math.min(
            maxWidth / imageWidth,
            maxHeight / imageHeight
        );

        const width = imageWidth * scale;
        const height = imageHeight * scale;

        const x = (SAMPLE_WIDTH - width) / 2;
        const y = (SAMPLE_HEIGHT - height) / 2;

        // High-quality portrait sampling.
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';

        // Improve facial details and color separation.
        context.filter =
            'contrast(1.3) saturate(1.2) brightness(1.06)';

        context.drawImage(
            image,
            x,
            y,
            width,
            height
        );

        context.filter = 'none';

        return canvas;
    }

    // --------------------------------------------------
    // FALLBACK — GOLDEN HEART + B & M MONOGRAM
    // --------------------------------------------------

    context.save();

    context.scale(
        SAMPLE_WIDTH / 220,
        SAMPLE_HEIGHT / 260
    );

    context.shadowColor = 'rgba(232, 199, 126, 0.8)';
    context.shadowBlur = 18;

    const gradient = context.createLinearGradient(
        0,
        25,
        0,
        220
    );

    gradient.addColorStop(0, '#FFF0C2');
    gradient.addColorStop(0.48, '#E8C77E');
    gradient.addColorStop(1, '#A87939');

    context.beginPath();

    context.moveTo(110, 220);

    context.bezierCurveTo(
        92, 200,
        25, 151,
        25, 88
    );

    context.bezierCurveTo(
        25, 20,
        99, 18,
        110, 76
    );

    context.bezierCurveTo(
        121, 18,
        195, 20,
        195, 88
    );

    context.bezierCurveTo(
        195, 151,
        128, 200,
        110, 220
    );

    context.closePath();

    context.fillStyle = gradient;
    context.fill();

    context.restore();

    // Center monogram.
    context.save();

    context.scale(
        SAMPLE_WIDTH / 220,
        SAMPLE_HEIGHT / 260
    );

    context.textAlign = 'center';
    context.textBaseline = 'middle';

    context.shadowColor = 'rgba(0,0,0,0.65)';
    context.shadowBlur = 5;

    context.fillStyle = '#25180E';

    context.font = 'bold 31px Georgia, serif';

    context.fillText(
        'B & M',
        110,
        123
    );

    context.restore();

    // Fine ornamental heart border.
    context.save();

    context.scale(
        SAMPLE_WIDTH / 220,
        SAMPLE_HEIGHT / 260
    );

    context.beginPath();

    context.moveTo(110, 220);

    context.bezierCurveTo(
        92, 200,
        25, 151,
        25, 88
    );

    context.bezierCurveTo(
        25, 20,
        99, 18,
        110, 76
    );

    context.bezierCurveTo(
        121, 18,
        195, 20,
        195, 88
    );

    context.bezierCurveTo(
        195, 151,
        128, 200,
        110, 220
    );

    context.strokeStyle = '#FFF0C2';
    context.lineWidth = 2;
    context.stroke();

    context.restore();

    return canvas;
}

// ======================================================
// PARTICLE COLOR PROCESSING
// PRESERVE ORIGINAL PHOTO COLORS
// ======================================================

function getWarmParticleColor(r, g, b, brightness) {
    // Preserve original portrait colors.
    const source = new THREE.Color(
        r / 255,
        g / 255,
        b / 255
    );

    // Apply a subtle champagne-gold tint.
    const warmth = brightness < 0.18
        ? 0.12
        : brightness > 0.75
            ? 0.18
            : 0.26;

    const warmGold = GOLD_COLORS.gold.clone();

    source.lerp(warmGold, warmth);

    // Preserve contrast between facial highlights and shadows.
    const contrast = 0.82 + brightness * 0.32;

    source.multiplyScalar(contrast);

    return source;
}

// ======================================================
// BUILD PARTICLE DATA FROM PHOTO
// ======================================================

function createParticleData(canvas, count) {
    const context = canvas.getContext('2d', {
        willReadFrequently: true,
    });

    if (!context) {
        throw new Error('Cannot read portrait pixels.');
    }

    const imageData = context.getImageData(
        0,
        0,
        SAMPLE_WIDTH,
        SAMPLE_HEIGHT
    );

    const pixels = imageData.data;

    const candidates = [];

    // Collect visible portrait pixels.
    for (let y = 0; y < SAMPLE_HEIGHT; y += 1) {
        for (let x = 0; x < SAMPLE_WIDTH; x += 1) {
            const index = (y * SAMPLE_WIDTH + x) * 4;

            const r = pixels[index];
            const g = pixels[index + 1];
            const b = pixels[index + 2];
            const a = pixels[index + 3];

            const brightness =
                (0.299 * r + 0.587 * g + 0.114 * b) / 255;

            // Preserve darker facial details.
            if (a < 15 || brightness < 0.018) {
                continue;
            }

            candidates.push({
                x,
                y,
                r,
                g,
                b,
                brightness,
            });
        }
    }

    if (candidates.length === 0) {
        throw new Error('Portrait contains no visible pixels.');
    }

    const initial = new Float32Array(count * 3);
    const target = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const random = Math.random;

    // Portrait dimensions.
    const portraitWidth = 3.9;
    const portraitHeight = 4.55;

    for (let i = 0; i < count; i += 1) {
        const candidateIndex =
            Math.floor(
                (i / count) * candidates.length
            );

        const pixel = candidates[
            Math.min(candidateIndex, candidates.length - 1)
        ];

        // Tiny sampling jitter for natural mosaic.
        const jitterX = (random() - 0.5) * 0.7;
        const jitterY = (random() - 0.5) * 0.7;

        const normalizedX =
            (pixel.x + jitterX) / SAMPLE_WIDTH;

        const normalizedY =
            (pixel.y + jitterY) / SAMPLE_HEIGHT;

        const targetX =
            (normalizedX - 0.5) * portraitWidth;

        const targetY =
            (0.5 - normalizedY) * portraitHeight;

        const targetZ =
            (pixel.brightness - 0.5) * 0.12 +
            (random() - 0.5) * 0.035;

        const p = i * 3;

        target[p] = targetX;
        target[p + 1] = targetY;
        target[p + 2] = targetZ;

        // Start particles in a loose celestial spiral.
        const angle =
            i * 2.399963 + random() * 0.6;

        const radius =
            2.7 + random() * 4.2;

        initial[p] =
            Math.cos(angle) * radius;

        initial[p + 1] =
            Math.sin(angle) * radius;

        initial[p + 2] =
            (random() - 0.5) * 5.5;

        // Original image color with subtle gold tint.
        const color = getWarmParticleColor(
            pixel.r,
            pixel.g,
            pixel.b,
            pixel.brightness
        );

        colors[p] = color.r;
        colors[p + 1] = color.g;
        colors[p + 2] = color.b;
    }

    return {
        initial,
        target,
        colors,
        count,
    };
}

// ======================================================
// PARTICLE MOSAIC GEOMETRY
// ======================================================

function createParticleGeometry(data) {
    const geometry = new THREE.BufferGeometry();

    const position = new Float32Array(
        data.initial
    );

    geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(position, 3)
    );

    geometry.setAttribute(
        'color',
        new THREE.BufferAttribute(data.colors, 3)
    );

    geometry.attributes.position.setUsage(
        THREE.DynamicDrawUsage
    );

    geometry.computeBoundingSphere();

    // Large bounds because particles begin dispersed.
    geometry.boundingSphere.radius = 30;

    return geometry;
}

// ======================================================
// PARTICLE PORTRAIT MOSAIC
// PARTICLES ONLY — NO ORIGINAL PHOTO RENDERING
// ======================================================

function ParticlePortrait({
    active = true,
    reducedMotion = false,
    mobile = false,
}) {
    const pointsRef = useRef(null);
    const materialRef = useRef(null);

    const assemblyStartedRef = useRef(false);
    const assemblyStartRef = useRef(0);
    const readyRef = useRef(false);

    const [particleData, setParticleData] = useState(null);

    const setWelcomeReady = useExperienceStore(
        (state) => state.setWelcomeReady
    );

    const count = mobile
        ? welcomeData.particles.mobile
        : welcomeData.particles.desktop;

    // --------------------------------------------------
    // LOAD IMAGE OR GENERATE FALLBACK
    // --------------------------------------------------

    useEffect(() => {
        if (!active) return;

        let disposed = false;

        setParticleData(null);
        setWelcomeReady(false);

        const buildFromImage = (image) => {
            if (disposed) return;

            try {
                const canvas = createPortraitCanvas(image);

                const data = createParticleData(
                    canvas,
                    count
                );

                if (!disposed) {
                    setParticleData(data);
                    assemblyStartedRef.current = false;
                    readyRef.current = false;
                }
            } catch (error) {
                console.warn(
                    'Portrait sampling failed. Using fallback.',
                    error
                );

                buildFallback();
            }
        };

        const buildFallback = () => {
            if (disposed) return;

            try {
                const canvas = createPortraitCanvas(null);

                const data = createParticleData(
                    canvas,
                    count
                );

                if (!disposed) {
                    setParticleData(data);
                    assemblyStartedRef.current = false;
                    readyRef.current = false;
                }
            } catch (error) {
                console.error(
                    'Welcome fallback generation failed:',
                    error
                );
            }
        };

        const image = new Image();

        image.onload = () => {
            buildFromImage(image);
        };

        image.onerror = () => {
            console.warn(
                'Anniversary portrait not found:',
                welcomeData.portraitSrc
            );

            buildFallback();
        };

        // Source image is sampled, never rendered directly.
        image.src = welcomeData.portraitSrc;

        return () => {
            disposed = true;

            image.onload = null;
            image.onerror = null;
            image.src = '';
        };
    }, [
        active,
        count,
        setWelcomeReady,
    ]);

    // --------------------------------------------------
    // PARTICLE GEOMETRY
    // --------------------------------------------------

    const geometry = useMemo(() => {
        if (!particleData) return null;

        return createParticleGeometry(particleData);
    }, [particleData]);

    // --------------------------------------------------
    // ASSEMBLY ANIMATION
    // --------------------------------------------------

    useFrame((state) => {
        if (
            !active ||
            !geometry ||
            !particleData ||
            !pointsRef.current
        ) {
            return;
        }

        const time = state.clock.elapsedTime;

        if (!assemblyStartedRef.current) {
            assemblyStartedRef.current = true;
            assemblyStartRef.current = time;
        }

        const duration = reducedMotion
            ? 0
            : welcomeData.particles.assemblyDuration;

        const elapsed =
            time - assemblyStartRef.current;

        const linearProgress =
            duration === 0
                ? 1
                : clamp(elapsed / duration, 0, 1);

        // Cubic ease-out.
        const progress =
            1 - Math.pow(1 - linearProgress, 3);

        const positions =
            geometry.attributes.position;

        const positionArray = positions.array;

        const initial = particleData.initial;
        const target = particleData.target;

        const assembling =
            linearProgress < 1;

        for (
            let i = 0;
            i < particleData.count;
            i += 1
        ) {
            const p = i * 3;

            const swirl =
                assembling
                    ? (1 - progress) * 0.22
                    : 0;

            const wave =
                Math.sin(time * 1.25 + i * 0.017) *
                0.006;

            positionArray[p] =
                THREE.MathUtils.lerp(
                    initial[p],
                    target[p],
                    progress
                ) +
                Math.cos(time * 0.75 + i * 0.025) * swirl;

            positionArray[p + 1] =
                THREE.MathUtils.lerp(
                    initial[p + 1],
                    target[p + 1],
                    progress
                ) +
                Math.sin(time * 0.8 + i * 0.021) * swirl;

            positionArray[p + 2] =
                THREE.MathUtils.lerp(
                    initial[p + 2],
                    target[p + 2],
                    progress
                ) +
                (assembling ? 0 : wave);
        }

        positions.needsUpdate = true;

        // Stronger particle visibility with gentle shimmer.
        if (materialRef.current && !reducedMotion) {
            materialRef.current.opacity =
                0.98 + Math.sin(time * 1.25) * 0.02;
        }

        // Announce when portrait assembly completes.
        if (
            linearProgress >= 1 &&
            !readyRef.current
        ) {
            readyRef.current = true;
            setWelcomeReady(true);
        }
    });

    if (!geometry) return null;

    return (
        <points
            ref={pointsRef}
            geometry={geometry}
            frustumCulled={false}
            renderOrder={1}
        >
            <pointsMaterial
                ref={materialRef}
                vertexColors

                // More visible particles.
                size={mobile ? 0.038 : 0.030}

                sizeAttenuation
                transparent

                // Higher particle opacity.
                opacity={1}

                depthWrite={false}

                // Prevent excessive additive glow.
                blending={THREE.NormalBlending}

                toneMapped={false}
            />
        </points>
    );
}

// ======================================================
// CELESTIAL HALO RING
// ======================================================

function CelestialHalo() {
    const haloRef = useRef(null);

    useFrame((state, delta) => {
        if (!haloRef.current) return;

        haloRef.current.rotation.z += delta * 0.012;

        const time = state.clock.elapsedTime;

        haloRef.current.scale.setScalar(
            1 + Math.sin(time * 0.75) * 0.004
        );
    });

    return (
        <group
            ref={haloRef}
            position={[0, 0, -0.28]}
        >
            {/* Main metallic halo */}

            <mesh>
                <torusGeometry
                    args={[
                        welcomeData.halo.radius,
                        welcomeData.halo.tube,
                        16,
                        144,
                    ]}
                />

                <meshStandardMaterial
                    color={welcomeData.halo.color}
                    metalness={0.95}
                    roughness={0.2}
                    emissive="#A87939"
                    emissiveIntensity={0.28}
                />
            </mesh>

            {/* Inner fine gold hairline */}

            <mesh position={[0, 0, 0.025]}>
                <torusGeometry
                    args={[
                        welcomeData.halo.radius - 0.11,
                        0.009,
                        8,
                        144,
                    ]}
                />

                <meshBasicMaterial
                    color="#FFF0C2"
                    transparent
                    opacity={0.72}
                    toneMapped={false}
                />
            </mesh>

            {/* Outer decorative ring */}

            <mesh position={[0, 0, -0.025]}>
                <torusGeometry
                    args={[
                        welcomeData.halo.radius + 0.12,
                        0.009,
                        8,
                        144,
                    ]}
                />

                <meshBasicMaterial
                    color="#C6A15B"
                    transparent
                    opacity={0.48}
                />
            </mesh>

            {/* Center radial halo glow */}

            <mesh position={[0, 0, -0.18]}>
                <circleGeometry args={[2.75, 96]} />

                <shaderMaterial
                    transparent
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                    uniforms={{
                        uColor: {
                            value: new THREE.Color(
                                welcomeData.halo.glowColor
                            ),
                        },
                    }}
                    vertexShader={`
                        varying vec2 vUv;

                        void main() {
                            vUv = uv;

                            gl_Position =
                                projectionMatrix *
                                modelViewMatrix *
                                vec4(position, 1.0);
                        }
                    `}
                    fragmentShader={`
                        varying vec2 vUv;
                        uniform vec3 uColor;

                        void main() {
                            float distanceFromCenter =
                                distance(vUv, vec2(0.5));

                            float glow =
                                1.0 - smoothstep(
                                    0.05,
                                    0.52,
                                    distanceFromCenter
                                );

                            float alpha =
                                glow * 0.14;

                            gl_FragColor =
                                vec4(uColor, alpha);
                        }
                    `}
                />
            </mesh>

            {/* Warm halo illumination */}

            <pointLight
                position={[0, 0, 0.3]}
                color={welcomeData.halo.glowColor}
                intensity={0.55}
                distance={7}
                decay={2}
            />
        </group>
    );
}

// ======================================================
// BACKGROUND STAR FIELD
// ======================================================

function WelcomeStarField({ reducedMotion = false }) {
    const pointsRef = useRef(null);

    const geometry = useMemo(() => {
        const count = 420;
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i += 1) {
            positions[i * 3] =
                (Math.random() - 0.5) * 22;

            positions[i * 3 + 1] =
                (Math.random() - 0.5) * 15;

            positions[i * 3 + 2] =
                -Math.random() * 16 - 4;
        }

        const result = new THREE.BufferGeometry();

        result.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        return result;
    }, []);

    useFrame((_, delta) => {
        if (reducedMotion || !pointsRef.current) {
            return;
        }

        pointsRef.current.rotation.y += delta * 0.003;
        pointsRef.current.rotation.z += delta * 0.0006;
    });

    return (
        <points
            ref={pointsRef}
            geometry={geometry}
            frustumCulled={false}
        >
            <pointsMaterial
                color="#E8C77E"
                size={0.032}
                transparent
                opacity={0.55}
                sizeAttenuation
                depthWrite={false}
                fog={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

// ======================================================
// MAIN ANNIVERSARY INTRO SCENE
// ======================================================

export function AnniversaryIntroScene({
    active = true,
}) {
    const {
        camera,
        size,
    } = useThree();

    const sceneGroupRef = useRef(null);

    const [pointerTarget, setPointerTarget] = useState({
        x: 0,
        y: 0,
    });

    // --------------------------------------------------
    // WELCOME STATE
    // --------------------------------------------------

    const hasEnteredStory = useExperienceStore(
        (state) => state.hasEnteredStory
    );

    // --------------------------------------------------
    // DEVICE INFORMATION
    // --------------------------------------------------

    const mobile = size.width < 768;

    const aspect =
        size.width / Math.max(size.height, 1);

    const reducedMotion = useMemo(() => {
        if (typeof window === 'undefined') {
            return false;
        }

        return (
            window.matchMedia?.(
                '(prefers-reduced-motion: reduce)'
            ).matches ?? false
        );
    }, []);

    // --------------------------------------------------
    // RESPONSIVE CAMERA
    // --------------------------------------------------

    useEffect(() => {
        if (
            !active ||
            hasEnteredStory ||
            !camera.isPerspectiveCamera
        ) {
            return;
        }

        const fov = mobile ? 42 : 38;

        const requiredHeight =
            mobile ? 5.9 : 5.35;

        const distance =
            requiredHeight /
            (
                2 *
                Math.tan(
                    THREE.MathUtils.degToRad(fov / 2)
                )
            );

        const safeDistance = Math.max(
            mobile ? 8.2 : 7.2,
            distance
        );

        camera.position.set(
            0,
            0,
            safeDistance
        );

        camera.fov = fov;

        camera.lookAt(0, 0, 0);

        camera.updateProjectionMatrix();

    }, [
        active,
        hasEnteredStory,
        camera,
        mobile,
        aspect,
    ]);

    // --------------------------------------------------
    // GENTLE POINTER / TOUCH PARALLAX
    // --------------------------------------------------

    useEffect(() => {
        if (!active || hasEnteredStory || reducedMotion) {
            return;
        }

        const handlePointerMove = (event) => {
            const x =
                (event.clientX / window.innerWidth) * 2 - 1;

            const y =
                (event.clientY / window.innerHeight) * 2 - 1;

            setPointerTarget({
                x: clamp(x, -1, 1),
                y: clamp(y, -1, 1),
            });
        };

        window.addEventListener(
            'pointermove',
            handlePointerMove,
            { passive: true }
        );

        return () => {
            window.removeEventListener(
                'pointermove',
                handlePointerMove
            );
        };
    }, [
        active,
        hasEnteredStory,
        reducedMotion,
    ]);

    // --------------------------------------------------
    // APPLY POINTER PARALLAX
    // --------------------------------------------------

    useFrame((_, delta) => {
        if (
            !active ||
            hasEnteredStory ||
            !sceneGroupRef.current ||
            reducedMotion
        ) {
            return;
        }

        const targetRotationY =
            pointerTarget.x * 0.025;

        const targetRotationX =
            pointerTarget.y * 0.018;

        sceneGroupRef.current.rotation.y =
            THREE.MathUtils.damp(
                sceneGroupRef.current.rotation.y,
                targetRotationY,
                2.2,
                delta
            );

        sceneGroupRef.current.rotation.x =
            THREE.MathUtils.damp(
                sceneGroupRef.current.rotation.x,
                targetRotationX,
                2.2,
                delta
            );
    });

    // --------------------------------------------------
    // STOP RENDERING AFTER STORY ENTRY
    // --------------------------------------------------

    if (!active || hasEnteredStory) {
        return null;
    }

    // --------------------------------------------------
    // WELCOME SCENE
    // --------------------------------------------------

    return (
        <>
            <color
                attach="background"
                args={['#070708']}
            />

            <fog
                attach="fog"
                args={['#070708', 12, 30]}
            />

            <ambientLight
                intensity={0.36}
                color="#EAD9B8"
            />

            <directionalLight
                position={[3, 5, 5]}
                intensity={0.72}
                color="#F3D9A7"
            />

            <group
                ref={sceneGroupRef}
                scale={mobile ? 0.84 : 0.95}
            >
                <WelcomeStarField
                    reducedMotion={reducedMotion}
                />

                <CelestialHalo />

                <ParticlePortrait
                    active={active}
                    reducedMotion={reducedMotion}
                    mobile={mobile}
                />
            </group>
        </>
    );
}

export default AnniversaryIntroScene;