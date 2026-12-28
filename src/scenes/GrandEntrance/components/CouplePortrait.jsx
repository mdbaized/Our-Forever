
import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// ======================================================
// PORTRAIT CONFIGURATION
// ======================================================

const IMAGE_PATH = '/images/couple-cutout.png';

const FLOOR_Y = -0.09;
const PORTRAIT_Z = 1.15;
const PORTRAIT_MAX_HEIGHT = 2.5;
const PORTRAIT_MAX_WIDTH = 2.15;

// ======================================================
// OPTIMIZED TEXTURE CREATION
// ======================================================

function createOptimizedTexture(
    sourceTexture,
    maxDimension,
    anisotropy
) {
    const image = sourceTexture.image;

    const originalWidth =
        image?.naturalWidth || image?.width || 1;

    const originalHeight =
        image?.naturalHeight || image?.height || 1;

    const largestDimension = Math.max(
        originalWidth,
        originalHeight
    );

    // Keep original texture when already within the limit
    if (largestDimension <= maxDimension) {
        sourceTexture.colorSpace = THREE.SRGBColorSpace;
        sourceTexture.anisotropy = anisotropy;
        sourceTexture.needsUpdate = true;

        return sourceTexture;
    }

    // Calculate proportional resize
    const scale = maxDimension / largestDimension;

    const targetWidth = Math.max(
        1,
        Math.round(originalWidth * scale)
    );

    const targetHeight = Math.max(
        1,
        Math.round(originalHeight * scale)
    );

    // Preserve PNG transparency
    const canvas = document.createElement('canvas');

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext('2d', {
        alpha: true,
    });

    // Fallback to original image if canvas is unavailable
    if (!context) {
        sourceTexture.colorSpace = THREE.SRGBColorSpace;
        sourceTexture.anisotropy = anisotropy;
        sourceTexture.needsUpdate = true;

        return sourceTexture;
    }

    context.clearRect(
        0,
        0,
        targetWidth,
        targetHeight
    );

    context.drawImage(
        image,
        0,
        0,
        targetWidth,
        targetHeight
    );

    // Create optimized GPU texture
    const optimizedTexture = new THREE.CanvasTexture(canvas);

    optimizedTexture.colorSpace = THREE.SRGBColorSpace;
    optimizedTexture.anisotropy = anisotropy;
    optimizedTexture.needsUpdate = true;

    // Release original texture resources
    sourceTexture.dispose();

    return optimizedTexture;
}

// ======================================================
// CONTACT SHADOW
// ======================================================

function ContactShadow({ width, z }) {
    return (
        <mesh
            position={[0, FLOOR_Y + 0.008, z]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={1}
        >
            <planeGeometry args={[width, 0.82]} />

            <shaderMaterial
                transparent
                depthWrite={false}
                toneMapped={false}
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

                    void main() {
                        vec2 centered = (vUv - 0.5) * 2.0;

                        float distanceFromCenter = length(
                            centered * vec2(1.0, 0.72)
                        );

                        float falloff = exp(
                            -distanceFromCenter *
                            distanceFromCenter * 5.5
                        );

                        float alpha = 0.38 * falloff;

                        gl_FragColor = vec4(
                            vec3(0.012, 0.009, 0.006),
                            alpha
                        );
                    }
                `}
            />
        </mesh>
    );
}

// ======================================================
// COUPLE PORTRAIT
// ======================================================

export function CouplePortrait() {
    const [texture, setTexture] = useState(null);

    const { gl, size } = useThree();

    const isMobile = size.width < 768;

    // Responsive GPU texture settings
    const maxTextureDimension = Math.min(
        isMobile ? 1024 : 2048,
        gl.capabilities.maxTextureSize || 2048
    );

    const anisotropy = Math.max(
        1,
        Math.min(
            isMobile ? 1 : 4,
            gl.capabilities.getMaxAnisotropy()
        )
    );

    // ======================================================
    // LOAD AND OPTIMIZE PORTRAIT TEXTURE
    // ======================================================

    useEffect(() => {
        let active = true;
        let loadedTexture = null;

        const loader = new THREE.TextureLoader();

        loader.load(
            IMAGE_PATH,

            (loaded) => {
                if (!active) {
                    loaded.dispose();
                    return;
                }

                let optimizedTexture;

                try {
                    optimizedTexture = createOptimizedTexture(
                        loaded,
                        maxTextureDimension,
                        anisotropy
                    );
                } catch (error) {
                    console.warn(
                        'Portrait optimization failed. Using original texture.',
                        error
                    );

                    loaded.colorSpace = THREE.SRGBColorSpace;
                    loaded.anisotropy = anisotropy;
                    loaded.needsUpdate = true;

                    optimizedTexture = loaded;
                }

                if (!active) {
                    optimizedTexture.dispose();
                    return;
                }

                loadedTexture = optimizedTexture;

                setTexture(optimizedTexture);
            },

            undefined,

            (error) => {
                console.error(
                    `Unable to load couple portrait: ${IMAGE_PATH}`,
                    error
                );
            }
        );

        return () => {
            active = false;

            loadedTexture?.dispose();
        };
    }, [gl, maxTextureDimension, anisotropy]);

    // Keep corridor visible while PNG loads
    if (!texture) return null;

    // ======================================================
    // PRESERVE ORIGINAL IMAGE ASPECT RATIO
    // ======================================================

    const originalWidth = texture.image?.width || 1;
    const originalHeight = texture.image?.height || 1;

    const aspectRatio = originalWidth / originalHeight;

    const portraitHeight = Math.min(
        PORTRAIT_MAX_HEIGHT,
        PORTRAIT_MAX_WIDTH / aspectRatio
    );

    const portraitWidth = portraitHeight * aspectRatio;

    const imageBottom = FLOOR_Y + 0.008;

    const imageCenterY =
        imageBottom + portraitHeight / 2;

    const shadowWidth = Math.max(
        1.35,
        portraitWidth * 1.12
    );

    // ======================================================
    // RENDER
    // ======================================================

    return (
        <group name="foreground-couple-portrait">

            {/* Soft contact shadow on marble aisle */}

            <ContactShadow
                width={shadowWidth}
                z={PORTRAIT_Z}
            />

            {/* Transparent warm-tinted couple cutout */}

            <mesh
                position={[
                    0,
                    imageCenterY,
                    PORTRAIT_Z,
                ]}
                renderOrder={2}
            >
                <planeGeometry
                    args={[
                        portraitWidth,
                        portraitHeight,
                    ]}
                />

                <meshBasicMaterial
                    map={texture}
                    color="#FFE6C2"
                    transparent
                    alphaTest={0.05}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    toneMapped={false}
                />
            </mesh>

        </group>
    );
}

export default CouplePortrait;
