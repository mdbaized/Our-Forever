
export function PlaceholderChapterScene({ chapter }) {
    return (
        <group>
            {/* Central golden object */}
            <mesh position={[0, 0, 0]}>
                <icosahedronGeometry args={[0.85, 2]} />
                <meshStandardMaterial
                    color="#c6a46a"
                    metalness={0.85}
                    roughness={0.22}
                    wireframe
                />
            </mesh>

            {/* Decorative rings */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.35, 0.012, 12, 100]} />
                <meshStandardMaterial
                    color="#d6b984"
                    metalness={0.8}
                    roughness={0.3}
                />
            </mesh>

            <mesh rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[1.6, 0.009, 12, 100]} />
                <meshStandardMaterial
                    color="#a9854f"
                    metalness={0.8}
                    roughness={0.35}
                />
            </mesh>
        </group>
    );
}
