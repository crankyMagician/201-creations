import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import gentilisBoldJson from 'three/examples/fonts/gentilis_bold.typeface.json';
import { LuxuryMaterials } from '../materials/goldTextures';

export interface MonumentController {
  group: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  pulseBling: () => void;
  update: (dt: number, elapsed: number) => void;
}

/**
 * Creates a tapered trapezoidal 24K gold bullion ingot bar.
 */
function createBullionGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const w = 0.56;
  const h = 0.24;
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w * 0.4, h / 2);
  shape.lineTo(-w * 0.4, h / 2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function createBullionPyramid(mats: LuxuryMaterials): THREE.Group {
  const stack = new THREE.Group();
  const barGeo = createBullionGeometry();

  // 3-layer pyramid of 24K gold bars (3x2 bottom, 2x1 middle, 1 top)
  const layers = [
    { y: 0.14, rows: [[-0.64, 0, 0.64]], zs: [-0.18, 0.18] },
    { y: 0.4, rows: [[-0.32, 0.32]], zs: [0] },
    { y: 0.66, rows: [[0]], zs: [0] },
  ];

  for (const layer of layers) {
    for (const z of layer.zs) {
      for (const x of layer.rows[0]) {
        const bar = new THREE.Mesh(barGeo, mats.goldMirror);
        bar.position.set(x, layer.y, z);
        bar.rotation.y = (Math.random() - 0.5) * 0.04;
        bar.castShadow = true;
        stack.add(bar);
      }
    }
  }
  return stack;
}

function createGiantCrown(mats: LuxuryMaterials): THREE.Group {
  const crown = new THREE.Group();

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.15, 20, 48),
    mats.goldMirror,
  );
  baseRing.rotation.x = Math.PI / 2;
  crown.add(baseRing);

  const upperRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.07, 16, 48),
    mats.goldBaroque,
  );
  upperRing.rotation.x = Math.PI / 2;
  upperRing.position.y = 0.25;
  crown.add(upperRing);

  // Crimson velvet dome inside crown
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mats.crimsonVelvet,
  );
  dome.position.y = 0.06;
  crown.add(dome);

  // 10 gleaming spikes with alternating rubies & blinding diamonds
  const count = 10;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = a;

    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 8), mats.goldMirror);
    spike.position.set(0.96, 0.5, 0);
    spike.rotation.z = -0.22;
    arm.add(spike);

    const tipGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.13, 0),
      i % 2 === 0 ? mats.diamondCrystal : mats.rubyGem,
    );
    tipGem.position.set(1.05, 0.96, 0);
    arm.add(tipGem);

    const bandGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      i % 2 === 0 ? mats.rubyGem : mats.diamondCrystal,
    );
    bandGem.position.set(1.08, 0.02, 0);
    arm.add(bandGem);

    crown.add(arm);
  }

  // Grand Sovereign Orb + Cross on top
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), mats.goldMirror);
  orb.position.y = 1.05;
  crown.add(orb);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.55, 0.09), mats.goldMirror);
  crossV.position.y = 1.45;
  crown.add(crossV);

  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.09), mats.goldMirror);
  crossH.position.y = 1.52;
  crown.add(crossH);

  return crown;
}

export function buildGoldMonument(mats: LuxuryMaterials): MonumentController {
  const root = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];

  const loader = new FontLoader();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const font = loader.parse(gentilisBoldJson as any);

  // =========================================================================
  // 1. MONUMENTAL TIERED BLACK-AND-GOLD MARBLE ALTAR PLINTH
  // =========================================================================
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.55, 3.6), mats.blackMarble);
  plinth1.position.y = 0.275;
  plinth1.receiveShadow = true;
  root.add(plinth1);

  const plinth1Trim = new THREE.Mesh(new THREE.BoxGeometry(12.35, 0.1, 3.75), mats.goldMirror);
  plinth1Trim.position.y = 0.56;
  root.add(plinth1Trim);

  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.65, 2.7), mats.blackMarble);
  plinth2.position.y = 0.9;
  plinth2.receiveShadow = true;
  root.add(plinth2);

  const plinth2Trim = new THREE.Mesh(new THREE.BoxGeometry(10.75, 0.12, 2.85), mats.goldMirror);
  plinth2Trim.position.y = 1.24;
  root.add(plinth2Trim);

  // Bullion bar pyramids flanking the altar
  const leftBullion = createBullionPyramid(mats);
  leftBullion.position.set(-4.85, 0.58, 1.0);
  leftBullion.rotation.y = 0.28;
  root.add(leftBullion);

  const rightBullion = createBullionPyramid(mats);
  rightBullion.position.set(4.85, 0.58, 1.0);
  rightBullion.rotation.y = -0.28;
  root.add(rightBullion);

  // =========================================================================
  // 2. MASSIVE EXTRUDED 3D "201" + "CREATIONS" SOLID-GOLD TEXT
  // =========================================================================
  const textGroup = new THREE.Group();
  textGroup.position.y = 1.5;
  root.add(textGroup);

  const geo201 = new TextGeometry('201', {
    font,
    size: 2.85,
    depth: 0.72,
    curveSegments: 24,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.09,
    bevelOffset: 0,
    bevelSegments: 8,
  });
  geo201.computeBoundingBox();
  geo201.center();

  const mesh201 = new THREE.Mesh(geo201, mats.goldMirror);
  mesh201.position.set(0, 3.05, 0.25);
  mesh201.castShadow = true;
  textGroup.add(mesh201);
  interactiveMeshes.push(mesh201);

  const geoCreations = new TextGeometry('CREATIONS', {
    font,
    size: 0.92,
    depth: 0.36,
    curveSegments: 16,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.042,
    bevelSegments: 5,
  });
  geoCreations.computeBoundingBox();
  geoCreations.center();

  const meshCreations = new THREE.Mesh(geoCreations, mats.goldMirror);
  meshCreations.position.set(0, 0.85, 0.35);
  meshCreations.castShadow = true;
  textGroup.add(meshCreations);
  interactiveMeshes.push(meshCreations);

  // Embossed solid-gold dividing bar with center diamond between "201" and "CREATIONS"
  const dividerBar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 0.16), mats.goldBaroque);
  dividerBar.position.set(0, 1.52, 0.35);
  textGroup.add(dividerBar);

  const centerDiamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    mats.diamondCrystal,
  );
  centerDiamond.position.set(0, 1.52, 0.48);
  textGroup.add(centerDiamond);

  // Subtle embossed "24K" subtitle below CREATIONS on the plinth face
  const geoSub = new TextGeometry('24K  PURE  OPULENCE', {
    font,
    size: 0.24,
    depth: 0.08,
    curveSegments: 10,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  geoSub.center();
  const meshSub = new THREE.Mesh(geoSub, mats.goldBaroque);
  meshSub.position.set(0, 0.9, 1.42);
  root.add(meshSub);

  // =========================================================================
  // 3. FLOATING GIANT IMPERIAL CROWN ABOVE "201"
  // =========================================================================
  const giantCrown = createGiantCrown(mats);
  giantCrown.position.set(0, 6.75, 0.25);
  root.add(giantCrown);
  interactiveMeshes.push(giantCrown);

  // =========================================================================
  // 4. ROTATING BAROQUE GOLDEN SUNBURST HALO BEHIND THE MONUMENT
  // =========================================================================
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 4.45, -1.05);
  root.add(haloGroup);

  const outerHaloRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.11, 18, 84),
    mats.goldBaroque,
  );
  haloGroup.add(outerHaloRing);

  const innerHaloRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.55, 0.065, 16, 72),
    mats.goldMirror,
  );
  haloGroup.add(innerHaloRing);

  // 28 dramatic sunburst golden rays (classic baroque/oligarch iconography!)
  const rayCount = 28;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const isLong = i % 2 === 0;
    const len = isLong ? 2.6 : 1.55;
    const ray = new THREE.Mesh(
      new THREE.ConeGeometry(isLong ? 0.16 : 0.1, len, 4),
      isLong ? mats.goldMirror : mats.goldBaroque,
    );
    ray.position.set(
      Math.cos(a) * (3.6 + len * 0.45),
      Math.sin(a) * (3.6 + len * 0.45),
      0,
    );
    ray.rotation.z = a - Math.PI / 2;
    haloGroup.add(ray);
  }

  // Orbiting diamond gems along the halo ring
  const haloDiamonds = new THREE.Group();
  haloGroup.add(haloDiamonds);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      i % 3 === 0 ? mats.rubyGem : mats.diamondCrystal,
    );
    gem.position.set(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 0.18);
    haloDiamonds.add(gem);
  }

  // =========================================================================
  // 5. ANIMATED SPECULAR GLINT SPARKLES PINGING OFF THE "201" LETTERS
  // =========================================================================
  const glintPositions: Array<[number, number, number]> = [
    [-2.55, 5.4, 0.85],
    [-1.1, 4.1, 0.88],
    [0.05, 5.6, 0.86],
    [1.45, 4.95, 0.88],
    [2.5, 5.55, 0.85],
    [-2.9, 2.55, 0.82],
    [0.0, 3.02, 0.92],
    [2.85, 2.5, 0.82],
    [0.0, 7.9, 0.6],
  ];

  const glints: Array<{ sprite: THREE.Sprite; phase: number; speed: number; baseScale: number }> = [];
  glintPositions.forEach((pos, idx) => {
    const mat = new THREE.SpriteMaterial({
      map: mats.sparkleTexture,
      color: 0xfff3be,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(...pos);
    root.add(sprite);
    glints.push({
      sprite,
      phase: idx * 0.92,
      speed: 2.2 + (idx % 3) * 0.65,
      baseScale: 0.85 + (idx % 2) * 0.45,
    });
  });

  // Dedicated front fill light + sweeping highlight so "201 CREATIONS" gleams heroically in 3D!
  const frontFill = new THREE.PointLight(0xffdf80, 7.5, 18, 1.4);
  frontFill.position.set(0, 4.6, 4.2);
  root.add(frontFill);

  const sweepLight = new THREE.PointLight(0xfff0b8, 7.5, 16, 1.5);
  sweepLight.position.set(0, 4.5, 3.5);
  root.add(sweepLight);

  let blingBoost = 0;

  const pulseBling = () => {
    blingBoost = 1.0;
  };

  const update = (dt: number, elapsed: number) => {
    blingBoost = Math.max(0, blingBoost - dt * 1.4);

    // Majestic slow counter-rotation of the sunburst halo
    haloGroup.rotation.z = elapsed * 0.08 + blingBoost * 0.4;
    haloDiamonds.rotation.z = -elapsed * 0.16;

    // Floating rotating crown
    giantCrown.rotation.y = elapsed * 0.55;
    giantCrown.position.y = 6.75 + Math.sin(elapsed * 1.8) * 0.14;

    // Gentle hover & shimmer on center diamond
    centerDiamond.rotation.y = elapsed * 1.6;
    centerDiamond.rotation.x = elapsed * 0.7;

    // Sweep specular light back and forth across "201 CREATIONS" so the gold ALWAYS gleams!
    sweepLight.position.x = Math.sin(elapsed * 0.95) * 6.2;
    sweepLight.position.y = 4.4 + Math.cos(elapsed * 1.3) * 1.5;
    sweepLight.intensity = 5.2 + blingBoost * 10;

    // Ping-pong lens glints on letter corners
    for (const g of glints) {
      const wave = Math.max(0, Math.sin(elapsed * g.speed + g.phase));
      const flare = Math.pow(wave, 6) + blingBoost * 0.55;
      const s = g.baseScale * (0.1 + flare * 0.85);
      g.sprite.scale.set(s, s, 1);
      g.sprite.material.opacity = Math.min(0.95, 0.06 + flare * 0.85);
    }
  };

  return {
    group: root,
    interactiveMeshes,
    pulseBling,
    update,
  };
}
