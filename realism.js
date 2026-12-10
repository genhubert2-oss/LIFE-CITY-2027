import * as THREE from 'three';

// Lightweight procedural PBR-style surfaces. No external image downloads required.
function noiseTexture(base, fleck, size = 256, density = 4200) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < density; i++) {
    const shade = Math.random() > 0.5 ? fleck : 'rgba(0,0,0,0.10)';
    ctx.fillStyle = shade;
    const s = Math.random() * 2.2 + 0.35;
    ctx.globalAlpha = Math.random() * 0.48 + 0.12;
    ctx.fillRect(Math.random() * size, Math.random() * size, s, s);
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function facadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#aaa69d';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = '#77736c';
    ctx.fillRect(0, y, 512, 2);
    for (let x = 0; x < 512; x += 128) {
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.fillRect(x + 3, y + 3, 120, 56);
      ctx.fillStyle = 'rgba(0,0,0,.06)';
      ctx.fillRect(x + 3, y + 58, 120, 3);
    }
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.045)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createRealisticMaterials() {
  const asphaltMap = noiseTexture('#343638', 'rgba(190,190,185,.22)', 256, 6500);
  const concreteMap = noiseTexture('#999995', 'rgba(255,255,255,.25)', 256, 3500);
  const grassMap = noiseTexture('#53694a', 'rgba(105,135,75,.35)', 256, 5000);
  const facadeMap = facadeTexture();
  const asphalt = new THREE.MeshStandardMaterial({ map: asphaltMap, color: 0xffffff, roughness: 0.96 });
  const concrete = new THREE.MeshStandardMaterial({ map: concreteMap, color: 0xffffff, roughness: 0.92 });
  const grass = new THREE.MeshStandardMaterial({ map: grassMap, color: 0xffffff, roughness: 1 });
  const facade = new THREE.MeshStandardMaterial({ map: facadeMap, color: 0xffffff, roughness: 0.88 });
  return { asphalt, concrete, grass, facade };
}
