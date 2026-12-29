import * as THREE from 'three';

export interface LuxuryMaterials {
  goldMirror: THREE.MeshPhysicalMaterial;
  goldBaroque: THREE.MeshPhysicalMaterial;
  goldBrushed: THREE.MeshPhysicalMaterial;
  roseGold: THREE.MeshPhysicalMaterial;
  crimsonVelvet: THREE.MeshPhysicalMaterial;
  blackMarble: THREE.MeshPhysicalMaterial;
  whiteMarble: THREE.MeshPhysicalMaterial;
  rubyGem: THREE.MeshPhysicalMaterial;
  diamondCrystal: THREE.MeshPhysicalMaterial;
  floorMedallion: THREE.MeshPhysicalMaterial;
  coinGold: THREE.MeshPhysicalMaterial;
  sparkleTexture: THREE.CanvasTexture;
}

/**
 * Generates a high-contrast procedural "Dubai Penthouse / Gold Vault" PMREM environment map
 * so metallic 24K gold reflects dazzling warm amber strips, bright chandelier globes,
 * crisp white diamond highlights, and dramatic obsidian/crimson depth.
 */
export function createOligarchEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0503);

  // Warm dark obsidian-velvet room enclosure for rich metallic contrast
  const roomMat = new THREE.MeshBasicMaterial({
    color: 0x090402,
    side: THREE.BackSide,
  });
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 24, 40), roomMat);
  envScene.add(room);

  // High-contrast studio/palace softboxes: crisp specular ribbons against deep dark shadows
  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    size: [number, number];
    color: number;
    intensity: number;
  }> = [
    // Overhead chandelier glow
    { pos: [0, 11.5, 0], rot: [Math.PI / 2, 0, 0], size: [10, 10], color: 0xffe49e, intensity: 1.9 },
    // Front high gold key strip
    { pos: [0, 6.5, 18], rot: [0, Math.PI, 0], size: [20, 2.4], color: 0xffc857, intensity: 1.8 },
    // Crisp white diamond highlight bar top-left
    { pos: [-16, 7, 10], rot: [0, Math.PI / 3, 0], size: [9, 2.2], color: 0xfff8e6, intensity: 2.5 },
    // Warm amber highlight bar top-right
    { pos: [16, 6, 10], rot: [0, -Math.PI / 3, 0], size: [9, 2.4], color: 0xffa61a, intensity: 2.0 },
    // Side vertical gilded light pillars (classic vertical gold reflections!)
    { pos: [-18, 0, -2], rot: [0, Math.PI / 2, 0], size: [2.2, 16], color: 0xffd978, intensity: 1.6 },
    { pos: [18, 0, -2], rot: [0, -Math.PI / 2, 0], size: [2.2, 16], color: 0xffd978, intensity: 1.6 },
    { pos: [-12, 2, -17], rot: [0, 0, 0], size: [2.8, 14], color: 0xd97d0e, intensity: 1.4 },
    { pos: [12, 2, -17], rot: [0, 0, 0], size: [2.8, 14], color: 0xffebb0, intensity: 1.6 },
    // Crimson velvet bounced accent strip near floor
    { pos: [0, -8, 16], rot: [0, Math.PI, 0], size: [24, 3], color: 0x5c0612, intensity: 0.9 },
    { pos: [0, -11, 0], rot: [-Math.PI / 2, 0, 0], size: [28, 28], color: 0x1a0e03, intensity: 0.6 },
  ];

  for (const p of panels) {
    const col = new THREE.Color(p.color).multiplyScalar(p.intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.size[0], p.size[1]), mat);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
  }

  // Ring of crisp chandelier bulbs inside env map
  const bulbGeo = new THREE.SphereGeometry(0.65, 12, 12);
  const bulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xfff4c8).multiplyScalar(2.8),
  });
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(Math.cos(angle) * 11, 9.5, Math.sin(angle) * 11);
    envScene.add(bulb);
  }

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return envRT.texture;
}

function createMarbleTexture(
  baseHex: string,
  veinPrimary: string,
  veinSecondary: string,
  seed: number,
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Deterministic PRNG
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Soft cloudy marble strata
  for (let i = 0; i < 45; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 80 + rand() * 240;
    const g = ctx.createRadialGradient(x, y, 5, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(212, 175, 55, 0.06)' : 'rgba(255, 255, 255, 0.035)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Sweeping gold marble veins
  const drawVein = (color: string, width: number, alpha: number, bumpColor: string) => {
    ctx.save();
    bCtx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    bCtx.strokeStyle = bumpColor;
    bCtx.globalAlpha = alpha * 0.7;
    bCtx.lineWidth = width * 1.1;

    let x = rand() * size;
    let y = 0;
    let angle = Math.PI * 0.35 + (rand() - 0.5) * 0.8;

    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(x, y);
    bCtx.moveTo(x, y);

    for (let step = 0; step < 36; step++) {
      angle += (rand() - 0.5) * 0.55;
      const len = 25 + rand() * 35;
      x += Math.cos(angle) * len;
      y += Math.sin(angle) * len;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }
    ctx.stroke();
    bCtx.stroke();
    ctx.restore();
    bCtx.restore();
  };

  for (let i = 0; i < 22; i++) {
    drawVein(veinPrimary, 1.2 + rand() * 3.2, 0.45 + rand() * 0.45, '#e8e8e8');
  }
  for (let i = 0; i < 36; i++) {
    drawVein(veinSecondary, 0.5 + rand() * 1.4, 0.25 + rand() * 0.35, '#a0a0a0');
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createFloorMedallionTexture(): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep translucent black marble base so reflector shines through!
  ctx.fillStyle = '#070504';
  ctx.fillRect(0, 0, size, size);

  // Subtle marble tiles grid
  ctx.strokeStyle = 'rgba(218, 175, 55, 0.22)';
  ctx.lineWidth = 3;
  const tile = size / 12;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tile, 0);
    ctx.lineTo(i * tile, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * tile);
    ctx.lineTo(size, i * tile);
    ctx.stroke();
  }

  // Sweeping gold marble veins across the floor
  let s = 20124;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 42; i++) {
    ctx.save();
    ctx.strokeStyle = i % 3 === 0 ? '#ffd978' : '#b8861e';
    ctx.globalAlpha = 0.2 + rand() * 0.3;
    ctx.lineWidth = 1.5 + rand() * 3.5;
    let x = rand() * size;
    let y = rand() * size;
    let a = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 28; k++) {
      a += (rand() - 0.5) * 0.6;
      x += Math.cos(a) * 45;
      y += Math.sin(a) * 45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Grand Baroque Concentric Gold Medallion in the center
  const drawRing = (r: number, width: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  };

  drawRing(860, 14, '#d4af37');
  drawRing(830, 5, '#ffe799');
  drawRing(680, 10, '#c89b2c');
  drawRing(655, 4, '#fff1be');
  drawRing(430, 12, '#e0b844');
  drawRing(395, 5, '#ffd700');

  // Baroque 24-point starburst inlay
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 24; i++) {
    ctx.rotate((Math.PI * 2) / 24);
    ctx.beginPath();
    ctx.moveTo(430, 0);
    ctx.lineTo(650, -24);
    ctx.lineTo(820, 0);
    ctx.lineTo(650, 24);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(224, 180, 62, 0.34)' : 'rgba(130, 14, 24, 0.35)';
    ctx.fill();
    ctx.strokeStyle = '#f5d26b';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Greek-key / Versace-esque border blocks around outer ring
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = '#f7d56c';
    ctx.lineWidth = 4;
    ctx.strokeRect(838, -14, 16, 28);
    ctx.restore();
  }

  // Center "201" inlaid medallion text
  ctx.fillStyle = 'rgba(255, 215, 0, 0.55)';
  ctx.font = 'bold 170px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('201', 0, -20);
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('✦ CREATIONS ✦', 0, 95);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCoinBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(c, c, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(c, c, 90, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('201', c, c - 6);

  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('24K', c, c + 56);

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createSparkleTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, 'rgba(255, 255, 240, 1)');
  grad.addColorStop(0.18, 'rgba(255, 224, 110, 0.9)');
  grad.addColorStop(0.5, 'rgba(255, 180, 30, 0.25)');
  grad.addColorStop(1, 'rgba(255, 180, 30, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Sharp 4-point diamond flare rays
  ctx.fillStyle = 'rgba(255, 250, 220, 0.95)';
  ctx.beginPath();
  ctx.moveTo(c, 4);
  ctx.quadraticCurveTo(c + 5, c - 5, size - 4, c);
  ctx.quadraticCurveTo(c + 5, c + 5, c, size - 4);
  ctx.quadraticCurveTo(c - 5, c + 5, 4, c);
  ctx.quadraticCurveTo(c - 5, c - 5, c, 4);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLuxuryMaterials(): LuxuryMaterials {
  const blackMarbleTex = createMarbleTexture('#0c0a09', '#e5bd4b', '#8f6b18', 101);
  blackMarbleTex.map.repeat.set(2, 2);
  blackMarbleTex.bumpMap.repeat.set(2, 2);

  const whiteMarbleTex = createMarbleTexture('#f4ede1', '#d4af37', '#b59a6b', 202);
  whiteMarbleTex.map.repeat.set(2, 3);
  whiteMarbleTex.bumpMap.repeat.set(2, 3);

  const medallionTex = createFloorMedallionTexture();
  const coinBump = createCoinBumpTexture();
  const sparkleTexture = createSparkleTexture();

  const goldMirror = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf6be2c),
    metalness: 1.0,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
    envMapIntensity: 1.25,
  });

  const goldBaroque = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xcf9117),
    metalness: 1.0,
    roughness: 0.27,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.05,
  });

  const goldBrushed = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf2c249),
    metalness: 0.96,
    roughness: 0.32,
    clearcoat: 0.35,
    envMapIntensity: 1.0,
  });

  const roseGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xe6986a),
    metalness: 1.0,
    roughness: 0.2,
    clearcoat: 0.85,
    envMapIntensity: 1.15,
  });

  const crimsonVelvet = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x630512),
    roughness: 0.88,
    metalness: 0.04,
    sheen: 1.0,
    sheenRoughness: 0.38,
    sheenColor: new THREE.Color(0xc91632),
  });

  const blackMarble = new THREE.MeshPhysicalMaterial({
    map: blackMarbleTex.map,
    bumpMap: blackMarbleTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.9,
  });

  const whiteMarble = new THREE.MeshPhysicalMaterial({
    map: whiteMarbleTex.map,
    bumpMap: whiteMarbleTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.26,
    metalness: 0.05,
    clearcoat: 0.6,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.65,
  });

  const rubyGem = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xc40024),
    emissive: new THREE.Color(0x4a000d),
    emissiveIntensity: 0.45,
    metalness: 0.1,
    roughness: 0.06,
    clearcoat: 1.0,
    ior: 1.77,
    reflectivity: 1.0,
    envMapIntensity: 1.6,
  });

  const diamondCrystal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0xffe9ad),
    emissiveIntensity: 0.25,
    metalness: 0.12,
    roughness: 0.03,
    transmission: 0.55,
    thickness: 0.5,
    ior: 2.4,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
  });

  const floorMedallion = new THREE.MeshPhysicalMaterial({
    map: medallionTex,
    roughness: 0.1,
    metalness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 0.85,
  });

  const coinGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf7c531),
    bumpMap: coinBump,
    bumpScale: 0.035,
    metalness: 1.0,
    roughness: 0.18,
    clearcoat: 0.85,
    envMapIntensity: 1.25,
  });

  return {
    goldMirror,
    goldBaroque,
    goldBrushed,
    roseGold,
    crimsonVelvet,
    blackMarble,
    whiteMarble,
    rubyGem,
    diamondCrystal,
    floorMedallion,
    coinGold,
    sparkleTexture,
  };
}
