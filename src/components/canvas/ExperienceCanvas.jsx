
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
          dpr={CANVAS_CONFIG.dpr}
          camera={CANVAS_CONFIG.camera}
          gl={CANVAS_CONFIG.gl}
          onCreated={({ gl }) => {
            gl.setClearColor(CANVAS_CONFIG.background, 1);

            if (onReady) onReady();
          }}
        >
          <Suspense fallback={null}>
            <AmbientBackdrop />

            {/* Hybrid Camera System */}
            <CameraController />

            {/* Dynamic Chapter Scene */}
            <SceneManager />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
