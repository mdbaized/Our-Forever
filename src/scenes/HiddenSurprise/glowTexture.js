import * as THREE from 'three';

/**
 * Generates a soft circular radial gradient texture with zero hard edges
 * so glow halos never render as visible rectangles.
 */
export function createRadialGlowTexture(innerColor = 'rgba(255, 208, 130, 1)', midColor = 'rgba(255, 190, 95, 0.32)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(0.7, 'rgba(255, 180, 80, 0.08)');
  grad.addColorStop(1, 'rgba(255, 180, 80, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
