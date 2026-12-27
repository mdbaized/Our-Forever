
import { useEffect, useState } from 'react';
import * as THREE from 'three';

const IMAGE_PATH = '/images/couple-cutout.png';

const FLOOR_Y = -0.09;
const PORTRAIT_Z = 1.15;
const PORTRAIT_MAX_HEIGHT = 2.5;
const PORTRAIT_MAX_WIDTH = 2.15;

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

export function CouplePortrait() {
    const [texture, setTexture] = useState(null);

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

                loaded.colorSpace = THREE.SRGBColorSpace;
                loaded.anisotropy = 4;
                loaded.needsUpdate = true;

                loadedTexture = loaded;
                setTexture(loaded);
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
    }, []);

    // Keep the corridor visible while the PNG loads.
    if (!texture) return null;

    const originalWidth = texture.image?.width || 1;
    const originalHeight = texture.image?.height || 1;

    const aspectRatio = originalWidth / originalHeight;

    // Preserve the original image aspect ratio.
    const portraitHeight = Math.min(
        PORTRAIT_MAX_HEIGHT,
        PORTRAIT_MAX_WIDTH / aspectRatio
    );

    const portraitWidth = portraitHeight * aspectRatio;

    const imageBottom = FLOOR_Y + 0.008;
    const imageCenterY = imageBottom + portraitHeight / 2;

    const shadowWidth = Math.max(
        1.35,
        portraitWidth * 1.12
    );

    return (
        <group name="foreground-couple-portrait">

            {/* Soft contact shadow on the marble aisle */}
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
                    args={[portraitWidth, portraitHeight]}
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
