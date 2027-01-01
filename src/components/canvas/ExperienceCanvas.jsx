import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';

import { CANVAS_CONFIG } from '../../data/sceneConfig';

import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { AmbientBackdrop } from './AmbientBackdrop';

import { SceneManager } from '../../systems/scene/SceneManager';
import { CameraController } from '../../systems/camera/CameraController';

export function ExperienceCanvas({ onReady }) {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-auto"
      aria-hidden="true"
    >
      <CanvasErrorBoundary>
        <Canvas
          dpr={[1, 1.5]}
          shadows={false}
          camera={CANVAS_CONFIG.camera}
          gl={{
            powerPreference: 'high-performance',
            antialias: true,
            stencil: false,
            depth: true,
            ...(CANVAS_CONFIG.gl || {}),
          }}
          onCreated={({ gl, scene, camera }) => {
            gl.setClearColor(CANVAS_CONFIG.background, 1);
            gl.compile(scene, camera);

            if (onReady) onReady();
          }}
        >
          <Suspense fallback={null}>
            <AmbientBackdrop />

            {/* Hybrid Camera System */}
            <CameraController />

            {/* Instant Pre-Warmed Chapter Scene Manager */}
            <SceneManager />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
