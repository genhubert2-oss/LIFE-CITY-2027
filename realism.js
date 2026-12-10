import * as THREE from 'three';

// Procedural PBR-style materials designed for mobile performance.
// These improve surface response and texture variation; they are not scanned photos.
function makeCanvasTexture(draw, size = 512, repeat = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function grain(ctx, size, count, alpha = 0.12) {
  for (let i = 0; i < count; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * alpha})`;
    const s = Math.random() * 2 + 0.35;
    ctx.fillRect(Math.random() * size, Math.random() * size, s, s);
  }
}

function asphaltTexture() {
  return makeCanvasTexture((ctx, s) => {
    ctx.fillStyle = '#343638'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1400; i++) {
      const r = Math.random() * 1.8 + 0.25;
      const c = 55 + Math.floor(Math.random() * 65);
      ctx.fillStyle = `rgba(${c},${c},${c},${Math.random() * 0.42})`;
      ctx.beginPath(); ctx.arc(Math.random() * s, Math.random() * s, r, 0, Math.PI * 2); ctx.fill();
    }
    // Fine aggregate flecks and a few subtle repaired seams.
    ctx.strokeStyle = 'rgba(12,14,15,.28)'; ctx.lineWidth = 2;
    for (let y = 95; y < s; y += 190) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y + 8); ctx.stroke(); }
    grain(ctx, s, 4500, 0.08);
  }, 512, [5, 5]);
}

function concreteTexture() {
  return makeCanvasTexture((ctx, s) => {
    ctx.fillStyle = '#969590'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(55,55,52,${Math.random() * 0.08})`;
      ctx.beginPath(); ctx.ellipse(Math.random()*s, Math.random()*s, Math.random()*28+4, Math.random()*9+2, Math.random(), 0, Math.PI*2); ctx.fill();
    }
    grain(ctx, s, 5200, 0.1);
  }, 512, [3, 3]);
}

function grassTexture() {
  return makeCanvasTexture((ctx, s) => {
    ctx.fillStyle = '#52664a'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 12000; i++) {
      const x = Math.random()*s, y = Math.random()*s;
      const green = 75 + Math.floor(Math.random()*75);
      ctx.strokeStyle = `rgba(${35+Math.floor(Math.random()*25)},${green},${30+Math.floor(Math.random()*24)},.45)`;
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+(Math.random()-.5)*3,y-2-Math.random()*5); ctx.stroke();
    }
  }, 512, [8, 8]);
}

function facadeTexture() {
  return makeCanvasTexture((ctx, s) => {
    ctx.fillStyle = '#aaa69e'; ctx.fillRect(0, 0, s, s);
    // Subtle concrete panel joints and weathering variation.
    for (let y = 0; y < s; y += 128) {
      ctx.fillStyle = 'rgba(45,43,40,.18)'; ctx.fillRect(0, y, s, 2);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, y+3, s, 2);
    }
    for (let i = 0; i < 45; i++) {
      const x = Math.random()*s, y = Math.random()*s;
      const w = 12+Math.random()*55, h = 2+Math.random()*12;
      ctx.fillStyle = `rgba(70,68,64,${Math.random()*.08})`; ctx.fillRect(x,y,w,h);
    }
    grain(ctx, s, 6500, 0.075);
  }, 512, [2, 2]);
}

function bumpFrom(source, strength = 1) {
  // Reuse the colour texture as a low-strength bump map to give surfaces depth.
  const bump = source.clone();
  bump.needsUpdate = true;
  bump.colorSpace = THREE.NoColorSpace;
  bump.repeat.copy(source.repeat);
  return bump;
}

export function createRealisticMaterials() {
  const asphaltMap = asphaltTexture();
  const concreteMap = concreteTexture();
  const grassMap = grassTexture();
  const facadeMap = facadeTexture();
  const asphalt = new THREE.MeshStandardMaterial({ map: asphaltMap, bumpMap: bumpFrom(asphaltMap), bumpScale: 0.035, roughness: 0.98 });
  const concrete = new THREE.MeshStandardMaterial({ map: concreteMap, bumpMap: bumpFrom(concreteMap), bumpScale: 0.045, roughness: 0.94 });
  const grass = new THREE.MeshStandardMaterial({ map: grassMap, bumpMap: bumpFrom(grassMap), bumpScale: 0.025, roughness: 1 });
  const facade = new THREE.MeshStandardMaterial({ map: facadeMap, bumpMap: bumpFrom(facadeMap), bumpScale: 0.025, roughness: 0.9 });
  return { asphalt, concrete, grass, facade };
}
