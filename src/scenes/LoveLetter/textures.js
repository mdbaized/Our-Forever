import * as THREE from 'three';

/**
 * Lightweight procedural canvas textures for Chapter VI.
 * Avoids external image dependencies and ensures realistic material response.
 */

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function createWalnutTextures() {
  const size = 512;
  const colorCanvas = createCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');

  // Rich dark walnut base
  const baseGrad = ctx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0, '#20130d');
  baseGrad.addColorStop(0.3, '#2d1c13');
  baseGrad.addColorStop(0.6, '#23150e');
  baseGrad.addColorStop(1, '#1d110b');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Flowing wood grain streaks
  for (let i = 0; i < 160; i += 1) {
    const x = (i / 160) * size;
    const width = 1 + ((i * 7) % 4);
    const alpha = 0.04 + ((i * 13) % 10) * 0.012;
    ctx.strokeStyle = i % 3 === 0 ? `rgba(74, 46, 28, ${alpha})` : `rgba(12, 7, 4, ${alpha * 1.4})`;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let y = 0; y <= size; y += 32) {
      const wave = Math.sin(y * 0.012 + i * 0.45) * 6 + Math.cos(y * 0.028 + i) * 2.5;
      if (y === 0) ctx.moveTo(x + wave, y);
      else ctx.lineTo(x + wave, y);
    }
    ctx.stroke();
  }

  // Subtle roughness map
  const roughCanvas = createCanvas(256, 256);
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#686868';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i += 1) {
    const x = (i / 90) * 256;
    const v = 86 + ((i * 17) % 44);
    rCtx.strokeStyle = `rgb(${v},${v},${v})`;
    rCtx.lineWidth = 2;
    rCtx.beginPath();
    rCtx.moveTo(x, 0);
    rCtx.lineTo(x + Math.sin(i) * 8, 256);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

export function createParchmentTexture() {
  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Soft warm parchment gradient
  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  grad.addColorStop(0, '#f6ecda');
  grad.addColorStop(0.65, '#eadbc0');
  grad.addColorStop(1, '#d5c19c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle cotton paper fibers
  for (let i = 0; i < 420; i += 1) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    const len = 6 + ((i * 19) % 18);
    const angle = (i * 0.71) % Math.PI;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(138, 108, 66, 0.045)' : 'rgba(255, 250, 238, 0.07)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Delicate horizontal ruled warmth (like fine stationery)
  ctx.strokeStyle = 'rgba(166, 134, 82, 0.075)';
  ctx.lineWidth = 1;
  for (let y = 56; y < size - 48; y += 28) {
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(size - 44, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createBlotterTexture() {
  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Deep obsidian-emerald leather blotter with antique gold border
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 180);
  grad.addColorStop(0, '#181414');
  grad.addColorStop(1, '#0d0b0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle leather grain
  for (let i = 0; i < 650; i += 1) {
    const x = (i * 53) % size;
    const y = (i * 97) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,240,210,0.02)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Double gold tooling border
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, size - 20, size - 20);
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(15, 15, size - 30, size - 30);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createWaxSealMonogramTexture() {
  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Deep glossy burgundy wax face
  const grad = ctx.createRadialGradient(
    size * 0.4,
    size * 0.35,
    size * 0.06,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, '#8d2a3f');
  grad.addColorStop(0.55, '#641D2C');
  grad.addColorStop(1, '#360d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Embossed outer antique gold double ring
  ctx.strokeStyle = '#E7D3A1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.41, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(198, 161, 91, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.365, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle embossed "B & M" gold monogram
  ctx.fillStyle = '#F3DFB2';
  ctx.shadowColor = 'rgba(20, 4, 8, 0.75)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.font = '600 50px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('B & M', size / 2, size / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
