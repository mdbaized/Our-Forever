
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

/* =========================================================
   CONFIGURATION
========================================================= */

const INVITATION_REVEAL_EVENT =
    'our-forever:invitation-reveal';

const GOLD = '#D4AF37';
const CHAMPAGNE = '#C89D4C';
const IVORY = '#F6EFE2';
const OBSIDIAN = '#070707';

/* =========================================================
   PROCEDURAL MICRO-GRAIN TEXTURE
========================================================= */

function createGrainTexture() {
    const size = 64;
    const data = new Uint8Array(size * size);

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const noise =
                Math.sin(x * 12.9898 + y * 78.233) *
                Math.cos(x * 4.1414 - y * 31.721);

            const value = 190 + Math.floor(
                Math.abs(noise) * 55
            );

            data[y * size + x] = Math.min(255, value);
        }
    }

    const texture = new THREE.DataTexture(
        data,
        size,
        size,
        THREE.RedFormat,
        THREE.UnsignedByteType
    );

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 4);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;

    return texture;
}

const GRAIN_TEXTURE = createGrainTexture();

/* =========================================================
   GEOMETRY HELPERS
========================================================= */

function makeCurve(points, closed = false) {
    return new THREE.CatmullRomCurve3(
        points.map(
            ([x, y, z]) => new THREE.Vector3(x, y, z)
        ),
        closed,
        'centripetal'
    );
}

/* Envelope front border */

const BODY_BORDER_CURVE = makeCurve([
    [-1.39, -0.88, 0.008],
    [-1.39, 0.88, 0.008],
    [1.39, 0.88, 0.008],
    [1.39, -0.88, 0.008],
    [-1.39, -0.88, 0.008],
], true);

/* Pocket with symmetrical V-shaped opening */

const POCKET_SHAPE = new THREE.Shape();

POCKET_SHAPE.moveTo(-1.4, 0.56);
POCKET_SHAPE.lineTo(0, -0.36);
POCKET_SHAPE.lineTo(1.4, 0.56);
POCKET_SHAPE.lineTo(1.4, -0.9);
POCKET_SHAPE.lineTo(-1.4, -0.9);
POCKET_SHAPE.closePath();

const POCKET_OUTLINE_CURVE = makeCurve([
    [-1.4, 0.56, 0.012],
    [0, -0.36, 0.012],
    [1.4, 0.56, 0.012],
    [1.4, -0.9, 0.012],
    [-1.4, -0.9, 0.012],
    [-1.4, 0.56, 0.012],
], true);

/* Top triangular flap */


/* TOP TRIANGULAR FLAP */

const FLAP_SHAPE = new THREE.Shape();

FLAP_SHAPE.moveTo(-1.4, 0);
FLAP_SHAPE.lineTo(1.4, 0);

/* Tip reaches the V-shaped pocket vertex */
FLAP_SHAPE.lineTo(0, -1.26);

FLAP_SHAPE.closePath();

/* OUTER GOLD FLAP TRIM */

const FLAP_BORDER_CURVE = makeCurve([
    [-1.4, 0, 0.012],
    [1.4, 0, 0.012],
    [0, -1.26, 0.012],
    [-1.4, 0, 0.012],
]);

/* INNER FLAP DETAIL */

const FLAP_INNER_CURVE = makeCurve([
    [-1.17, -0.035, 0.014],
    [0, -1.08, 0.014],
    [1.17, -0.035, 0.014],
]);

/* Card double-line frame */

const CARD_OUTER_CURVE = makeCurve([
    [-1.145, -0.695, 0.032],
    [-1.145, 0.695, 0.032],
    [1.145, 0.695, 0.032],
    [1.145, -0.695, 0.032],
    [-1.145, -0.695, 0.032],
], true);

const CARD_INNER_CURVE = makeCurve([
    [-1.105, -0.655, 0.034],
    [-1.105, 0.655, 0.034],
    [1.105, 0.655, 0.034],
    [1.105, -0.655, 0.034],
    [-1.105, -0.655, 0.034],
], true);

/* 3D heart shape */

const HEART_SHAPE = new THREE.Shape();

HEART_SHAPE.moveTo(0, -0.45);
HEART_SHAPE.bezierCurveTo(
    -0.15, -0.32,
    -0.5, -0.05,
    -0.5, 0.22
);
HEART_SHAPE.bezierCurveTo(
    -0.5, 0.55,
    -0.08, 0.65,
    0, 0.36
);
HEART_SHAPE.bezierCurveTo(
    0.08, 0.65,
    0.5, 0.55,
    0.5, 0.22
);
HEART_SHAPE.bezierCurveTo(
    0.5, -0.05,
    0.15, -0.32,
    0, -0.45
);
HEART_SHAPE.closePath();

/* =========================================================
   REUSABLE GOLD FOIL LINE
========================================================= */

function GoldTube({
    curve,
    radius = 0.004,
    color = GOLD,
}) {
    return (
        <mesh>
            <tubeGeometry
                args={[curve, 64, radius, 8, false]}
            />

            <meshStandardMaterial
                color={color}
                metalness={0.85}
                roughness={0.22}
            />
        </mesh>
    );
}

/* =========================================================
   CINEMATIC RADIAL HALO
========================================================= */

function RadialHalo() {
    return (
        <mesh
            position={[0, 0, -0.9]}
            renderOrder={-10}
        >
            <planeGeometry args={[6.5, 5.5]} />

            <shaderMaterial
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                uniforms={{
                    uColor: {
                        value: new THREE.Color(GOLD),
                    },
                    uIntensity: {
                        value: 0.19,
                    },
                }}
                vertexShader={`
          varying vec2 vUv;

          void main() {
            vUv = uv;

            gl_Position = projectionMatrix
              * modelViewMatrix
              * vec4(position, 1.0);
          }
        `}
                fragmentShader={`
          uniform vec3 uColor;
          uniform float uIntensity;

          varying vec2 vUv;

          void main() {
            vec2 centered = (vUv - 0.5) * vec2(1.0, 1.15);

            float distanceFromCenter = length(centered);

            float glow = exp(
              -distanceFromCenter
              * distanceFromCenter
              * 12.0
            );

            float alpha = glow * uIntensity;

            gl_FragColor = vec4(uColor, alpha);
          }
        `}
            />
        </mesh>
    );
}

/* =========================================================
   FLOATING GOLD DUST AND STARS
========================================================= */

function FloatingParticles({
    count = 48,
    color = GOLD,
    size = 0.025,
    opacity = 0.48,
}) {
    const pointsRef = useRef();

    const particleData = useMemo(() => {
        const positions = new Float32Array(count * 3);
        const baseY = new Float32Array(count);
        const phases = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const angle = i * 2.399963;
            const radius =
                0.7 + ((i * 37) % 100) / 100 * 2.3;

            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius * 0.85;
            const z = -0.45 - ((i * 17) % 100) / 100 * 0.45;

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            baseY[i] = y;
            phases[i] = i * 1.73;
        }

        return {
            positions,
            baseY,
            phases,
        };
    }, [count]);

    useFrame(({ clock }) => {
        if (!pointsRef.current) return;

        const geometry = pointsRef.current.geometry;
        const positionAttribute =
            geometry.attributes.position;

        const positions = positionAttribute.array;
        const time = clock.elapsedTime;

        for (let i = 0; i < count; i++) {
            positions[i * 3 + 1] =
                particleData.baseY[i] +
                Math.sin(time * 0.28 + particleData.phases[i]) * 0.075;

            positions[i * 3] +=
                Math.sin(time * 0.13 + particleData.phases[i]) * 0.00025;
        }

        positionAttribute.needsUpdate = true;
    });

    return (
        <points
            ref={pointsRef}
            frustumCulled={false}
        >
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[particleData.positions, 3]}
                />
            </bufferGeometry>

            <pointsMaterial
                color={color}
                size={size}
                transparent
                opacity={opacity}
                sizeAttenuation
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

/* =========================================================
   STAGE PEDESTAL
========================================================= */

function StagePedestal() {
    return (
        <group position={[0, 0, -0.12]}>
            {/* MAIN MATTE CHARCOAL CYLINDER */}

            <mesh
                position={[0, -1.17, 0]}
                castShadow
                receiveShadow
            >
                <cylinderGeometry
                    args={[1.62, 1.72, 0.34, 96, 1, false]}
                />

                <meshStandardMaterial
                    color="#111214"
                    roughness={0.72}
                    metalness={0.32}
                />
            </mesh>

            {/* TOP GOLD FOIL RIM */}

            <mesh
                position={[0, -1.005, 0]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[1.55, 0.014, 10, 96]} />

                <meshStandardMaterial
                    color="#D4AF37"
                    metalness={0.88}
                    roughness={0.2}
                />
            </mesh>

            {/* SECONDARY TOP EDGE */}

            <mesh
                position={[0, -1.025, 0]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[1.64, 0.009, 8, 96]} />

                <meshStandardMaterial
                    color="#8A6628"
                    metalness={0.85}
                    roughness={0.25}
                />
            </mesh>

            {/* LOWER GOLD RIM */}

            <mesh
                position={[0, -1.31, 0]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <torusGeometry args={[1.67, 0.012, 8, 96]} />

                <meshStandardMaterial
                    color="#A78135"
                    metalness={0.85}
                    roughness={0.3}
                />
            </mesh>

            {/* SUBTLE GLOW BELOW THE PLINTH */}

            <pointLight
                position={[0, -1.2, 0.7]}
                color="#D4AF37"
                intensity={0.7}
                distance={3}
                decay={2}
            />
        </group>
    );
}

/* =========================================================
   ENVELOPE BACK BODY
========================================================= */

function EnvelopeBody({ scale }) {
    return (
        <group scale={scale}>
            <mesh
                castShadow
                receiveShadow
            >
                <boxGeometry args={[2.8, 1.8, 0.12]} />

                <meshStandardMaterial
                    color="#141414"
                    roughness={0.85}
                    metalness={0.12}
                    bumpMap={GRAIN_TEXTURE}
                    bumpScale={0.009}
                />
            </mesh>

            {/* OUTER GOLD FOIL EDGES */}

            <group position={[0, 0, 0.06]}>
                <GoldTube
                    curve={BODY_BORDER_CURVE}
                    radius={0.005}
                />
            </group>
        </group>
    );
}

/* =========================================================
   V-SHAPED FRONT POCKET
========================================================= */

function EnvelopePocket({ scale }) {
    return (
        <group
            position={[0, 0, 0.145 * scale]}
            scale={scale}
        >
            {/* SOFT SHADOW UNDER POCKET */}

            <mesh position={[0, 0, -0.014]}>
                <shapeGeometry args={[POCKET_SHAPE]} />

                <meshBasicMaterial
                    color="#000000"
                    transparent
                    opacity={0.34}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* MATTE BLACK POCKET FACE */}

            <mesh
                position={[0, 0, 0]}
                castShadow
                receiveShadow
            >
                <shapeGeometry args={[POCKET_SHAPE]} />

                <meshStandardMaterial
                    color="#171717"
                    roughness={0.85}
                    metalness={0.12}
                    bumpMap={GRAIN_TEXTURE}
                    bumpScale={0.006}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* GOLD FOIL POCKET OUTLINE AND V-FOLD */}

            <GoldTube
                curve={POCKET_OUTLINE_CURVE}
                radius={0.005}
                color="#D4AF37"
            />

            {/* ADDITIONAL DIAGONAL FOLD DETAILS */}

            <GoldTube
                curve={makeCurve([
                    [-1.24, 0.47, 0.014],
                    [0, -0.36, 0.014],
                ])}
                radius={0.003}
                color="#A98238"
            />

            <GoldTube
                curve={makeCurve([
                    [0, -0.36, 0.014],
                    [1.24, 0.47, 0.014],
                ])}
                radius={0.003}
                color="#A98238"
            />
        </group>
    );
}

/* =========================================================
   OPENING ENVELOPE FLAP
========================================================= */

function EnvelopeFlap({ scale, flapRef }) {
    return (
        <group
            ref={flapRef}
            position={[0, 0.9 * scale, 0.165 * scale]}
            scale={scale}
        >
            {/* MATTE BLACK TRIANGULAR FLAP */}

            <mesh
                castShadow
                receiveShadow
            >
                <shapeGeometry args={[FLAP_SHAPE]} />

                <meshStandardMaterial
                    color="#141414"
                    roughness={0.82}
                    metalness={0.15}
                    bumpMap={GRAIN_TEXTURE}
                    bumpScale={0.006}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* METALLIC OUTER EDGE */}

            <GoldTube
                curve={FLAP_BORDER_CURVE}
                radius={0.005}
            />

            {/* INNER FOLD DETAIL */}

            <GoldTube
                curve={FLAP_INNER_CURVE}
                radius={0.003}
                color="#B8914F"
            />
        </group>
    );
}

/* =========================================================
   3D GOLD WAX SEAL - B & M
========================================================= */

function WaxSeal({ scale }) {
    return (
        <group
            position={[0, -0.36 * scale, 0.195 * scale]}
            scale={scale}
        >
            {/* GOLD SEAL BASE */}

            <mesh
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
            >
                <cylinderGeometry
                    args={[0.205, 0.205, 0.065, 64]}
                />

                <meshStandardMaterial
                    color="#C89D4C"
                    metalness={0.85}
                    roughness={0.25}
                />
            </mesh>

            {/* ORGANIC RAISED OUTER RIM */}

            <mesh position={[0, 0, 0.034]}>
                <torusGeometry
                    args={[0.195, 0.026, 12, 64]}
                />

                <meshStandardMaterial
                    color="#D4AF37"
                    metalness={0.9}
                    roughness={0.22}
                />
            </mesh>

            {/* INNER EMBOSSED RIM */}

            <mesh position={[0, 0, 0.038]}>
                <torusGeometry
                    args={[0.158, 0.006, 8, 64]}
                />

                <meshStandardMaterial
                    color="#8D682A"
                    metalness={0.85}
                    roughness={0.28}
                />
            </mesh>

            {/* MONOGRAM SHADOW */}

            <Text
                position={[0, 0, 0.039]}
                fontSize={0.095}
                color="#674719"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.01}
                fontWeight="600"
            >
                B &amp; M
            </Text>

            {/* MONOGRAM */}

            <Text
                position={[0, 0, 0.042]}
                fontSize={0.09}
                color="#F0D08B"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.005}
                fontWeight="600"
            >
                B &amp; M
            </Text>
        </group>
    );
}

/* =========================================================
   SOFT CARD CONTACT SHADOW
========================================================= */

function CardShadow() {
    return (
        <mesh position={[0, 0, -0.03]}>
            <planeGeometry args={[2.55, 1.65]} />

            <shaderMaterial
                transparent
                depthWrite={false}
                uniforms={{
                    uOpacity: {
                        value: 0.2,
                    },
                }}
                vertexShader={`
          varying vec2 vUv;

          void main() {
            vUv = uv;

            gl_Position = projectionMatrix
              * modelViewMatrix
              * vec4(position, 1.0);
          }
        `}
                fragmentShader={`
          uniform float uOpacity;

          varying vec2 vUv;

          void main() {
            float d = length((vUv - 0.5) * vec2(1.0, 1.4));
            float alpha = (1.0 - smoothstep(0.12, 0.52, d)) * uOpacity;

            gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
          }
        `}
            />
        </mesh>
    );
}

/* =========================================================
   3D INVITATION CARD
========================================================= */

function InvitationCard({ scale, cardRef }) {
    return (
        <group
            ref={cardRef}
            position={[0, -0.05, 0.09]}
            scale={scale}

        >
            {/* CONTACT SHADOW */}

            <CardShadow />

            {/* PEARL IVORY COTTON PAPER */}

            <mesh
                castShadow
                receiveShadow
            >
                <boxGeometry args={[2.45, 1.55, 0.045]} />

                <meshStandardMaterial
                    color={IVORY}
                    roughness={0.75}
                    metalness={0.02}
                    bumpMap={GRAIN_TEXTURE}
                    bumpScale={0.002}
                />
            </mesh>

            {/* OUTER GOLD FOIL FRAME */}

            <GoldTube
                curve={CARD_OUTER_CURVE}
                radius={0.005}
                color="#B8914F"
            />

            {/* INNER GOLD HAIRLINE */}

            <GoldTube
                curve={CARD_INNER_CURVE}
                radius={0.002}
                color="#D4AF37"
            />

            {/* TOP LEFT GEOMETRIC CORNER ACCENT */}

            <GoldTube
                curve={makeCurve([
                    [-1.07, 0.51, 0.036],
                    [-1.07, 0.63, 0.036],
                    [-0.91, 0.63, 0.036],
                ])}
                radius={0.003}
                color="#B8914F"
            />

            {/* TOP RIGHT GEOMETRIC CORNER ACCENT */}

            <GoldTube
                curve={makeCurve([
                    [1.07, 0.51, 0.036],
                    [1.07, 0.63, 0.036],
                    [0.91, 0.63, 0.036],
                ])}
                radius={0.003}
                color="#B8914F"
            />

            {/* EYEBROW HEADING */}

            <Text
                position={[0, 0.575, 0.058]}
                fontSize={0.095}
                color="#8C6A32"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.045}
                fontWeight="400"
                maxWidth={2.05}
                textAlign="center"
            >
                OUR FOREVER
            </Text>

            {/* COUPLE NAMES */}

            <Text
                position={[0, 0.375, 0.058]}
                fontSize={0.195}
                color="#5A401E"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.025}
                fontWeight="500"
                maxWidth={2.12}
                textAlign="center"
            >
                BAIZED &amp; MAHI
            </Text>

            {/* ORNAMENTAL DIVIDER LEFT */}

            <mesh position={[-0.34, 0.205, 0.058]}>
                <boxGeometry args={[0.53, 0.004, 0.003]} />

                <meshStandardMaterial
                    color="#C89D4C"
                    metalness={0.85}
                    roughness={0.22}
                />
            </mesh>

            {/* ORNAMENTAL DIVIDER RIGHT */}

            <mesh position={[0.34, 0.205, 0.058]}>
                <boxGeometry args={[0.53, 0.004, 0.003]} />

                <meshStandardMaterial
                    color="#C89D4C"
                    metalness={0.85}
                    roughness={0.22}
                />
            </mesh>

            {/* CENTER DIAMOND */}

            <mesh
                position={[0, 0.205, 0.061]}
                rotation={[0, 0, Math.PI / 4]}
            >
                <planeGeometry args={[0.035, 0.035]} />

                <meshStandardMaterial
                    color="#D4AF37"
                    metalness={0.85}
                    roughness={0.2}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* SUBTITLE */}

            <Text
                position={[0, 0.075, 0.058]}
                fontSize={0.065}
                color="#4A3B28"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.035}
                fontStyle="italic"
                fontWeight="400"
                maxWidth={2.12}
                textAlign="center"
            >
                A STORY WRITTEN IN LOVE
            </Text>

            {/* SOLID 3D GOLD HEART */}

            <mesh
                position={[0, -0.085, 0.06]}
                scale={[0.075, 0.075, 0.075]}
                castShadow
            >
                <extrudeGeometry
                    args={[
                        HEART_SHAPE,
                        {
                            depth: 0.12,
                            bevelEnabled: true,
                            bevelSegments: 3,
                            steps: 1,
                            bevelSize: 0.035,
                            bevelThickness: 0.025,
                        },
                    ]}
                />

                <meshStandardMaterial
                    color="#B88A3E"
                    metalness={0.78}
                    roughness={0.24}
                />
            </mesh>
        </group>
    );
}

/* =========================================================
   MAIN ENVELOPE REVEAL
========================================================= */

export function EnvelopeReveal() {
    const flapRef = useRef();
    const cardRef = useRef();

    const width =
        typeof window !== 'undefined'
            ? window.innerWidth
            : 390;

    const height =
        typeof window !== 'undefined'
            ? window.innerHeight
            : 844;

    const aspect = width / height;

    const scale =
        aspect < 0.52
            ? 0.74
            : aspect < 0.75
                ? 0.82
                : 1;

    /* ENVELOPE OPENING ANIMATION */

    useEffect(() => {
        const flap = flapRef.current;
        const card = cardRef.current;

        if (!flap || !card) return;

        flap.rotation.x = 0;

        card.position.set(0, -0.05, 0.09);

        const timeline = gsap.timeline({
            delay: 0.8,
        });

        // Brief opening pause

        timeline.to({}, {
            duration: 1.1,
        });

        // Flap opens upward and folds behind the card

        timeline.to(
            flap.rotation,
            {
                x: Math.PI * 0.88,
                duration: 1.3,
                ease: 'power3.inOut',
            }
        );

        // Card rises out of the V-shaped pocket

        timeline.to(
            card.position,
            {
                y: 1.42,
                duration: 1.8,
                ease: 'power3.out',

                onStart: () => {
                    window.dispatchEvent(
                        new Event(INVITATION_REVEAL_EVENT)
                    );
                },
            },
            '-=0.45'
        );

        return () => {
            timeline.kill();
        };
    }, []);

    return (
        <>
            {/* BACKGROUND HALO */}

            <RadialHalo />

            {/* GOLD DUST */}

            <FloatingParticles
                count={52}
                color="#D4AF37"
                size={0.028}
                opacity={0.48}
            />

            {/* SUBTLE STARS */}

            <FloatingParticles
                count={18}
                color="#F3DCA0"
                size={0.014}
                opacity={0.32}
            />

            {/* WARM CINEMATIC LIGHTING */}

            <ambientLight intensity={0.32} color="#E8D8B8" />

            <pointLight
                position={[0, 1.8, 2.8]}
                color="#F6D58A"
                intensity={3.5}
                distance={8}
                decay={2}
            />

            <pointLight
                position={[-3, 0.4, 1.5]}
                color="#D4AF37"
                intensity={1.6}
                distance={6}
                decay={2}
            />

            <pointLight
                position={[3, 0.3, 1.2]}
                color="#C89D4C"
                intensity={1.3}
                distance={6}
                decay={2}
            />

            <pointLight
                position={[0, 1.7, -2]}
                color="#D4AF37"
                intensity={2.5}
                distance={7}
                decay={2}
            />

            <spotLight
                position={[0, 4, 3]}
                target-position={[0, 0, 0]}
                color="#FFF0CC"
                intensity={12}
                angle={Math.PI / 5}
                penumbra={0.8}
                distance={9}
                decay={2}
                castShadow
                shadow-mapSize-width={512}
                shadow-mapSize-height={512}
            />

            {/* STAGE PEDESTAL */}

            <StagePedestal />

            {/* ENVELOPE ASSEMBLY */}

            <group>
                {/* BACK BODY */}

                <EnvelopeBody scale={scale} />

                {/* INVITATION CARD - BEHIND THE FRONT POCKET */}

                <InvitationCard
                    scale={scale}
                    cardRef={cardRef}
                />

                {/* V-SHAPED POCKET */}

                <EnvelopePocket scale={scale} />

                {/* OPENING FLAP */}

                <EnvelopeFlap
                    scale={scale}
                    flapRef={flapRef}
                />

                {/* 3D GOLD MONOGRAM WAX SEAL */}

                <WaxSeal scale={scale} />
            </group>
        </>
    );
}
export default EnvelopeReveal;