import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { useExperienceStore } from '../../store/experienceStore';

/**
 * Minimal atmospheric foundation inside the single persistent 3D Canvas.
 * Actual chapter environments and the Camera Director will be added in later phases.
 */
export function AmbientBackdrop() {
  const groupRef = useRef(null);
  const isPaused = useExperienceStore((s) => s.isPaused);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const step = isPaused ? delta * 0.25 : delta;
    groupRef.current.rotation.y += step * 0.035;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.08;
  });

  return (
    <group>
      <color attach="background" args={['#070708']} />
      <fog attach="fog" args={['#070708', 6, 18]} />

      {/* Subtle warm studio lighting */}
      <ambientLight intensity={0.28} color="#f4efe6" />
      <pointLight position={[0, 2.5, 4]} intensity={1.8} distance={14} color="#e6d2ad" />
      <pointLight position={[-4, -1.5, -2]} intensity={0.9} distance={12} color="#b8914f" />

      {/* Quiet drifting champagne-gold dust motes */}
      <group ref={groupRef}>
        <Sparkles
          count={64}
          scale={[11, 6, 7]}
          size={1.35}
          speed={isPaused ? 0.08 : 0.22}
          opacity={0.45}
          color="#d6b984"
        />
        <Sparkles
          count={24}
          scale={[7, 4, 5]}
          size={2.1}
          speed={isPaused ? 0.05 : 0.14}
          opacity={0.28}
          color="#f4efe6"
        />
      </group>
    </group>
  );
}
