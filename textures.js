import * as THREE from 'three';

export function createGlowTexture(inner = 'rgba(255,250,220,1)', mid = 'rgba(255,205,120,0.45)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(0.65, 'rgba(255,190,100,0.08)');
  grad.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowflakeTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(235,245,255,0.85)');
  grad.addColorStop(0.75, 'rgba(210,232,255,0.22)');
  grad.addColorStop(1, 'rgba(210,232,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSmokeTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 4, c, c, c);
  grad.addColorStop(0, 'rgba(230,236,245,0.6)');
  grad.addColorStop(0.45, 'rgba(205,216,232,0.28)');
  grad.addColorStop(1, 'rgba(200,212,228,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture(baseHex = '#6e4c32', grainHex = '#4f3320', planks = 6) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const plankH = size / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    // Slight tint shift per plank
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,230,200,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, size, plankH);

    // Subtle wood grain lines
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.28;
    for (let g = 0; g < 9; g++) {
      ctx.beginPath();
      const gy = y + 3 + Math.random() * (plankH - 6);
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(
        size * 0.3,
        gy + (Math.random() - 0.5) * 4,
        size * 0.7,
        gy + (Math.random() - 0.5) * 4,
        size,
        gy
      );
      ctx.lineWidth = 1 + Math.random() * 1.4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank seam
    ctx.fillStyle = 'rgba(20,12,8,0.45)';
    ctx.fillRect(0, y, size, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowSurfaceTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e7eff8';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 6;
    const shade = Math.random() > 0.45 ? 'rgba(255,255,255,0.22)' : 'rgba(165,190,222,0.16)';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp subtle sparkle flecks
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 68, 8, 64, 64, 72);
  grad.addColorStop(0, '#fff2c2');
  grad.addColorStop(0.55, '#f4b55c');
  grad.addColorStop(1, '#c46c2b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Mullions
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(58, 0, 12, 128);
  ctx.fillRect(0, 58, 128, 12);
  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 10;
  ctx.strokeRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(text, subText = '', bgHex = '#4b311e', textHex = '#fff3d6') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // Wooden base
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);

  // Subtle wood lines
  ctx.strokeStyle = 'rgba(255,220,175,0.08)';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 10);
    ctx.lineTo(512, i * 10 + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }

  // Painted border
  ctx.strokeStyle = '#e8c47a';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 140);

  // Main text
  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = subText ? '700 54px Georgia, serif' : '700 58px Georgia, serif';
  ctx.fillText(text, 256, subText ? 66 : 82);

  if (subText) {
    ctx.fillStyle = '#f2cb79';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(subText, 256, 118);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMusicNoteTexture(glyph = '♪') {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.shadowColor = 'rgba(255, 214, 128, 0.9)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffe5a8';
  ctx.font = '700 66px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, size / 2, size / 2 + 4);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
