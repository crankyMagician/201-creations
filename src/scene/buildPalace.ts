import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { LuxuryMaterials } from '../materials/goldTextures';
import { PALACE_RADIUS, WING_ZONES, WingZone } from '../games/types';

export interface PalaceController {
  group: THREE.Group;
  collectCourtyardCoins: (carPos: THREE.Vector3) => number;
  highlightZone: (zoneId: string | null) => void;
  setBeaconsVisible: (visible: boolean) => void;
  update: (dt: number, elapsed: number, blingLevel: number) => void;
}

/**
 * Absurdly tacky 24K Solid-Gold Indoor Dubai Palm Tree with glowing diamond coconuts!
 */
function createGoldPalmTree(mats: LuxuryMaterials): THREE.Group {
  const palm = new THREE.Group();

  // Marble & gold planter pot
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 1.05, 16), mats.blackMarble);
  pot.position.y = 0.52;
  palm.add(pot);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.09, 10, 28), mats.goldMirror);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 1.04;
  palm.add(potRim);

  // Stacked ringed solid-gold palm trunk
  const segs = 9;
  for (let i = 0; i < segs; i++) {
    const r = 0.28 - i * 0.016;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.9, r * 1.15, 0.78, 12),
      i % 2 === 0 ? mats.goldMirror : mats.goldBaroque,
    );
    seg.position.set(Math.sin(i * 0.16) * 0.35, 1.35 + i * 0.68, 0);
    seg.rotation.z = -0.05;
    palm.add(seg);
  }

  const crownPos = new THREE.Vector3(Math.sin(8 * 0.16) * 0.35, 1.35 + 8.6 * 0.68, 0);
  const topGroup = new THREE.Group();
  topGroup.position.copy(crownPos);
  palm.add(topGroup);

  // 3 hanging glowing diamond coconuts!
  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.diamondCrystal);
    coco.position.set(Math.cos(a) * 0.34, -0.18, Math.sin(a) * 0.34);
    topGroup.add(coco);
  }

  // 8 sweeping metallic gold palm fronds
  for (let f = 0; f < 8; f++) {
    const a = (f / 8) * Math.PI * 2;
    const frondGroup = new THREE.Group();
    frondGroup.rotation.y = a;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1.1, 0.75, 0),
      new THREE.Vector3(2.3, 0.35, 0),
      new THREE.Vector3(3.1, -0.75, 0),
    ]);
    const leaf = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.13, 6, false),
      f % 2 === 0 ? mats.goldMirror : mats.goldBrushed,
    );
    leaf.scale.set(1, 0.4, 2.2);
    frondGroup.add(leaf);
    topGroup.add(frondGroup);
  }

  return palm;
}

/**
 * Giant 24K Solid-Gold Guard Lion Statue wearing oversized mafia sunglasses & a ruby chain!
 */
function createGoldGuardLion(mats: LuxuryMaterials): THREE.Group {
  const lion = new THREE.Group();

  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 2.6), mats.blackMarble);
  ped.position.y = 0.5;
  lion.add(ped);
  const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.14, 2.74), mats.goldMirror);
  pedTrim.position.y = 1.02;
  lion.add(pedTrim);

  // Regal seated lion body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 1.35, 16), mats.goldMirror);
  body.position.set(0, 1.72, -0.1);
  body.rotation.x = 0.28;
  lion.add(body);

  // Giant golden mane collar
  const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), mats.goldBaroque);
  mane.position.set(0, 2.48, 0.22);
  lion.add(mane);

  // Head + snout
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 16), mats.goldMirror);
  head.position.set(0, 2.52, 0.45);
  lion.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.36), mats.goldMirror);
  snout.position.set(0, 2.42, 0.82);
  lion.add(snout);

  // Giant black sunglasses on the gold lion!
  const shades = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.19, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x050505 }),
  );
  shades.position.set(0, 2.6, 0.86);
  lion.add(shades);

  // Mini ruby crown on the lion!
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 6), mats.goldMirror);
  crown.position.set(0, 3.12, 0.42);
  lion.add(crown);

  // Front golden paws
  for (const px of [-0.36, 0.36]) {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.72), mats.goldMirror);
    paw.position.set(px, 1.22, 0.68);
    lion.add(paw);
  }

  return lion;
}

function createCorinthianColumn(mats: LuxuryMaterials, height = 9.2): THREE.Group {
  const col = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 1.55), mats.blackMarble);
  plinth.position.y = 0.275;
  col.add(plinth);

  const baseRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.11, 14, 28), mats.goldMirror);
  baseRing1.rotation.x = Math.PI / 2;
  baseRing1.position.y = 0.62;
  col.add(baseRing1);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, height, 20),
    mats.whiteMarble,
  );
  shaft.position.y = 0.85 + height / 2;
  col.add(shaft);

  // 6 vertical golden fluting ribs wrapping the shaft
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.044, height - 0.2, 6),
      mats.goldMirror,
    );
    rib.position.set(Math.cos(a) * 0.5, 0.85 + height / 2, Math.sin(a) * 0.5);
    col.add(rib);
  }

  const capY = 0.85 + height;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.46, 0.72, 14), mats.goldBaroque);
  bell.position.y = capY + 0.35;
  col.add(bell);

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.28, 1.65), mats.goldMirror);
  abacus.position.y = capY + 0.85;
  col.add(abacus);

  // Glowing golden sconce torch ring
  const sconceRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 24), mats.goldMirror);
  sconceRing.rotation.x = Math.PI / 2;
  sconceRing.position.y = 5.0;
  col.add(sconceRing);

  const sconceBulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffe188).multiplyScalar(1.45),
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), sconceBulbMat);
    flame.scale.set(0.75, 1.45, 0.75);
    flame.position.set(Math.cos(a) * 0.64, 5.22, Math.sin(a) * 0.64);
    col.add(flame);
  }

  return col;
}

function createWingSignTexture(zone: WingZone): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  // Rich crimson-obsidian plaque with gleaming baroque gold border
  const bg = ctx.createLinearGradient(0, 0, 768, 220);
  bg.addColorStop(0, '#2a030a');
  bg.addColorStop(0.5, '#120703');
  bg.addColorStop(1, '#2a030a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 220);

  ctx.strokeStyle = '#ffd55a';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 748, 200);
  ctx.strokeStyle = '#9e6f12';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 724, 176);

  ctx.fillStyle = '#fff0b3';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${zone.icon}  ${zone.name}`, 384, 88);

  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('✦ DRIVE ONTO GOLDEN PAD TO ENTER ✦', 384, 154);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createColossalChandelier(mats: LuxuryMaterials): {
  group: THREE.Group;
  candleMat: THREE.MeshBasicMaterial;
  light: THREE.PointLight;
} {
  const ch = new THREE.Group();

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.2, 16), mats.goldMirror);
  stem.position.y = 2.4;
  ch.add(stem);

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 24), mats.goldMirror);
  ch.add(core);

  const bottomFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), mats.diamondCrystal);
  bottomFinial.scale.set(0.8, 1.5, 0.8);
  bottomFinial.position.y = -1.65;
  ch.add(bottomFinial);

  const candleMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffea9f).multiplyScalar(1.5),
  });

  const tiers = [
    { radius: 3.1, y: 0.25, count: 16, crystalLen: 0.72 },
    { radius: 2.15, y: -0.45, count: 12, crystalLen: 0.58 },
    { radius: 1.25, y: -1.05, count: 8, crystalLen: 0.45 },
  ];

  for (const tier of tiers) {
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(tier.radius, 0.085, 14, 56),
      mats.goldMirror,
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = tier.y;
    ch.add(hoop);

    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2;
      const x = Math.cos(a) * tier.radius;
      const z = Math.sin(a) * tier.radius;

      if (i % 2 === 0) {
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.03, tier.radius, 8),
          mats.goldBaroque,
        );
        strut.position.set(x * 0.5, tier.y + 0.12, z * 0.5);
        strut.rotation.z = Math.PI / 2;
        strut.rotation.y = -a;
        ch.add(strut);
      }

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.12, 12), mats.goldMirror);
      cup.position.set(x, tier.y + 0.12, z);
      ch.add(cup);

      const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), candleMat);
      bulb.scale.set(0.75, 1.5, 0.75);
      bulb.position.set(x, tier.y + 0.34, z);
      ch.add(bulb);

      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mats.diamondCrystal);
      prism.scale.set(0.65, tier.crystalLen * 3.0, 0.65);
      prism.position.set(x, tier.y - tier.crystalLen * 0.65, z);
      ch.add(prism);
    }
  }

  const light = new THREE.PointLight(0xffda7a, 8, 34, 1.5);
  light.position.set(0, -0.5, 0);
  ch.add(light);

  return { group: ch, candleMat, light };
}

export function buildPalaceEnvironment(mats: LuxuryMaterials): PalaceController {
  const root = new THREE.Group();

  // =========================================================================
  // 1. EXPANDED DRIVABLE MIRROR-POLISHED VEINED MARBLE PALACE FLOOR (R = 46)
  // =========================================================================
  const reflectorGeo = new THREE.CircleGeometry(PALACE_RADIUS + 2, 64);
  const reflector = new Reflector(reflectorGeo, {
    clipBias: 0.003,
    textureWidth: 1024,
    textureHeight: 1024,
    color: 0x6b562e,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = -0.018;
  root.add(reflector);

  // Inner grand Baroque Medallion floor in the Rotunda
  const marbleOverlay = new THREE.Mesh(new THREE.CircleGeometry(18, 64), mats.floorMedallion);
  marbleOverlay.rotation.x = -Math.PI / 2;
  marbleOverlay.position.y = 0.002;
  marbleOverlay.receiveShadow = true;
  root.add(marbleOverlay);

  // Outer sweeping veined black-and-gold marble estate ring for driving!
  const outerFloorMat = mats.blackMarble.clone();
  outerFloorMat.transparent = true;
  outerFloorMat.opacity = 0.84;
  const outerMarble = new THREE.Mesh(
    new THREE.RingGeometry(17.9, PALACE_RADIUS + 2, 72),
    outerFloorMat,
  );
  outerMarble.rotation.x = -Math.PI / 2;
  outerMarble.position.y = 0.001;
  outerMarble.receiveShadow = true;
  root.add(outerMarble);

  // Raised golden molding rings framing the Grand Rotunda & Outer Estate Wall
  const rotundaRing = new THREE.Mesh(new THREE.TorusGeometry(15.8, 0.14, 14, 96), mats.goldMirror);
  rotundaRing.rotation.x = Math.PI / 2;
  rotundaRing.position.y = 0.04;
  root.add(rotundaRing);

  const estateWallRing = new THREE.Mesh(
    new THREE.TorusGeometry(PALACE_RADIUS - 1.2, 0.42, 16, 96),
    mats.goldMirror,
  );
  estateWallRing.rotation.x = Math.PI / 2;
  estateWallRing.position.y = 0.35;
  root.add(estateWallRing);

  // Perimeter low marble-and-gold balustrade wall around the entire palace compound
  const perimeterWall = new THREE.Mesh(
    new THREE.CylinderGeometry(PALACE_RADIUS, PALACE_RADIUS, 2.2, 64, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0x160904,
      metalness: 0.35,
      roughness: 0.35,
      side: THREE.BackSide,
    }),
  );
  perimeterWall.position.y = 1.1;
  root.add(perimeterWall);

  // Grand crimson velvet royal runner carpet in the central rotunda
  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.025, 22), mats.crimsonVelvet);
  runner.position.set(0, 0.014, 1.5);
  root.add(runner);

  for (const rx of [-1.92, 1.92]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 22), mats.goldMirror);
    trim.position.set(rx, 0.016, 1.5);
    root.add(trim);
  }

  // =========================================================================
  // 2. CENTRAL ROTUNDA COLONNADE + OUTER GRAND PALACE PERIMETER COLUMNS
  // =========================================================================
  const innerColumnPositions: Array<[number, number]> = [
    [-9.2, -9.2],
    [9.2, -9.2],
    [-11.2, -2.2],
    [11.2, -2.2],
    [-11.2, 4.6],
    [11.2, 4.6],
    [-9.2, 10.6],
    [9.2, 10.6],
  ];

  for (const [cx, cz] of innerColumnPositions) {
    const col = createCorinthianColumn(mats, 9.2);
    col.position.set(cx, 0, cz);
    root.add(col);
  }

  // 16 towering outer palace perimeter columns encircling the entire drivable estate!
  const outerCols = 16;
  for (let i = 0; i < outerCols; i++) {
    const a = (i / outerCols) * Math.PI * 2 + Math.PI / 16;
    const col = createCorinthianColumn(mats, 12.5);
    col.position.set(Math.cos(a) * (PALACE_RADIUS - 2.4), 0, Math.sin(a) * (PALACE_RADIUS - 2.4));
    root.add(col);
  }

  // =========================================================================
  // 3. GRAND BAROQUE ARCH & CRIMSON VELVET DRAPES BEHIND MONUMENT
  // =========================================================================
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -11.4);
  root.add(archGroup);

  const mainArch = new THREE.Mesh(
    new THREE.TorusGeometry(8.5, 0.42, 20, 64, Math.PI),
    mats.goldMirror,
  );
  mainArch.position.y = 4.6;
  archGroup.add(mainArch);

  const innerArch = new THREE.Mesh(
    new THREE.TorusGeometry(7.7, 0.18, 16, 64, Math.PI),
    mats.goldBaroque,
  );
  innerArch.position.y = 4.6;
  archGroup.add(innerArch);

  const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mats.rubyGem);
  keystone.scale.set(0.9, 1.3, 0.6);
  keystone.position.set(0, 13.1, 0.25);
  archGroup.add(keystone);

  for (const side of [-1, 1]) {
    for (let fold = 0; fold < 4; fold++) {
      const drape = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.82, 12.5, 16),
        mats.crimsonVelvet,
      );
      drape.position.set(side * (6.2 + fold * 1.15), 6.2, -0.4 - fold * 0.2);
      archGroup.add(drape);
    }

    const tie = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.12, 12, 32), mats.goldMirror);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(side * 7.8, 4.2, -0.5);
    archGroup.add(tie);
  }

  // Ornate gilded domed ceiling ring high overhead
  const ceilingRing = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.35, 16, 72), mats.goldBaroque);
  ceilingRing.rotation.x = Math.PI / 2;
  ceilingRing.position.set(0, 12.6, 0);
  root.add(ceilingRing);

  // =========================================================================
  // 4. 4 CRIMSON-VELVET BOULEVARDS & ORNATE DRIVE-IN MINIGAME PAVILIONS!
  // =========================================================================
  const padVisuals: Map<
    string,
    { ring: THREE.Mesh; mat: THREE.MeshBasicMaterial; beacon: THREE.Mesh; light: THREE.PointLight }
  > = new Map();

  for (const zone of WING_ZONES) {
    // Diagonal velvet-and-gold avenue carpet connecting Grand Rotunda -> Wing Pad
    const dirVec = zone.padPosition.clone();
    const len = dirVec.length() - 6;
    const angle = Math.atan2(dirVec.x, dirVec.z);

    const avenue = new THREE.Group();
    avenue.rotation.y = angle;
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.02, len), mats.crimsonVelvet);
    carpet.position.set(0, 0.012, 5.5 + len / 2);
    avenue.add(carpet);

    for (const ax of [-1.75, 1.75]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, len), mats.goldMirror);
      edge.position.set(ax, 0.014, 5.5 + len / 2);
      avenue.add(edge);
    }
    root.add(avenue);

    // Ornate Pavilion Archway & Floating Gold Signage at the Wing!
    const pavilion = new THREE.Group();
    pavilion.position.copy(zone.position);
    pavilion.rotation.y = Math.atan2(-zone.position.x, -zone.position.z);
    root.add(pavilion);

    // Octagonal black marble stage floor for each wing
    const stageFloor = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.8, 0.24, 8), mats.blackMarble);
    stageFloor.position.y = 0.12;
    pavilion.add(stageFloor);

    const stageRim = new THREE.Mesh(new THREE.TorusGeometry(8.35, 0.14, 12, 48), mats.goldMirror);
    stageRim.rotation.x = Math.PI / 2;
    stageRim.position.y = 0.25;
    pavilion.add(stageRim);

    // Flanking wing arch pillars & golden entrance arch (widened so minigame cameras are NEVER blocked!)
    for (const px of [-6.6, 6.6]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 6.8, 16), mats.goldBaroque);
      pillar.position.set(px, 3.4, 6.2);
      pavilion.add(pillar);

      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), mats.goldMirror);
      orb.position.set(px, 7.05, 6.2);
      pavilion.add(orb);
    }

    const entranceArch = new THREE.Mesh(
      new THREE.TorusGeometry(6.6, 0.24, 14, 48, Math.PI),
      mats.goldMirror,
    );
    entranceArch.position.set(0, 6.8, 6.2);
    pavilion.add(entranceArch);

    // Huge Readable Gilded Wing Banner Plaque above the archway!
    const signTex = createWingSignTexture(zone);
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 2.3, 0.24),
      [
        mats.goldMirror,
        mats.goldMirror,
        mats.goldMirror,
        mats.goldMirror,
        new THREE.MeshBasicMaterial({ map: signTex }),
        new THREE.MeshBasicMaterial({ map: signTex }),
      ],
    );
    signMesh.position.set(0, 9.2, 6.2);
    pavilion.add(signMesh);

    // Glowing Golden Drive-In Pad directly in front of the wing!
    const padMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(zone.accentHex).multiplyScalar(1.35),
      transparent: true,
      opacity: 0.85,
    });
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.14, 14, 48), padMat);
    padRing.rotation.x = Math.PI / 2;
    padRing.position.set(zone.padPosition.x, 0.08, zone.padPosition.z);
    root.add(padRing);

    const padInner = new THREE.Mesh(
      new THREE.CircleGeometry(3.05, 36),
      new THREE.MeshBasicMaterial({
        color: zone.accentHex,
        transparent: true,
        opacity: 0.16,
      }),
    );
    padInner.rotation.x = -Math.PI / 2;
    padInner.position.set(zone.padPosition.x, 0.05, zone.padPosition.z);
    root.add(padInner);

    // Floating spinning diamond beacon hovering HIGH above the drive-in pad
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), mats.diamondCrystal);
    beacon.position.set(zone.padPosition.x, 5.2, zone.padPosition.z);
    root.add(beacon);

    const wingLight = new THREE.PointLight(zone.accentHex, 7, 24, 1.5);
    wingLight.position.set(zone.position.x, 6.8, zone.position.z);
    root.add(wingLight);

    padVisuals.set(zone.id, { ring: padRing, mat: padMat, beacon, light: wingLight });
  }

  // =========================================================================
  // 4B. UNHINGED CARICATURE COURTYARD PROPS: GOLD PALM TREES & GUARD LIONS!
  // =========================================================================
  const palmPositions: Array<[number, number]> = [
    [-14.5, 0],
    [14.5, 0],
    [-6.5, 23.0],
    [6.5, 23.0],
    [0, -19.5],
    [-28, -4],
    [28, -4],
    [-28, 6],
    [28, 6],
  ];
  for (const [px, pz] of palmPositions) {
    const palm = createGoldPalmTree(mats);
    palm.position.set(px, 0, pz);
    palm.rotation.y = Math.atan2(-px, -pz);
    root.add(palm);
  }

  // Two Giant Solid-Gold Guard Lions in Aviator Sunglasses flanking the Velvet Entrance!
  for (const side of [-1, 1]) {
    const lion = createGoldGuardLion(mats);
    lion.position.set(side * 4.8, 0, 13.8);
    lion.rotation.y = side * -0.25;
    root.add(lion);
  }

  // =========================================================================
  // 5. COLLECTIBLE COURTYARD GOLD COINS TO RUN OVER WHILE DRIVING!
  // =========================================================================
  interface CourtyardCoin {
    mesh: THREE.Mesh;
    baseY: number;
    respawnTimer: number;
  }
  const courtyardCoins: CourtyardCoin[] = [];
  const pickupGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20);
  pickupGeo.rotateZ(Math.PI / 2);

  // Place lines of giant spinning coins along all 4 boulevards + ring around rotunda
  for (const zone of WING_ZONES) {
    for (let step = 1; step <= 3; step++) {
      const t = 0.28 + step * 0.18;
      const p = zone.padPosition.clone().multiplyScalar(t);
      const coin = new THREE.Mesh(pickupGeo, mats.coinGold);
      coin.position.set(p.x, 1.05, p.z);
      root.add(coin);
      courtyardCoins.push({ mesh: coin, baseY: 1.05, respawnTimer: 0 });
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const coin = new THREE.Mesh(pickupGeo, mats.coinGold);
    coin.position.set(Math.cos(a) * 14.2, 1.05, Math.sin(a) * 14.2);
    root.add(coin);
    courtyardCoins.push({ mesh: coin, baseY: 1.05, respawnTimer: 0 });
  }

  const collectCourtyardCoins = (carPos: THREE.Vector3): number => {
    let collected = 0;
    for (const c of courtyardCoins) {
      if (c.respawnTimer > 0) continue;
      const d = Math.hypot(carPos.x - c.mesh.position.x, carPos.z - c.mesh.position.z);
      if (d < 2.2) {
        c.respawnTimer = 14;
        c.mesh.visible = false;
        collected++;
      }
    }
    return collected;
  };

  let highlightedZoneId: string | null = null;
  const highlightZone = (zoneId: string | null) => {
    highlightedZoneId = zoneId;
  };

  const setBeaconsVisible = (visible: boolean) => {
    for (const pv of padVisuals.values()) {
      pv.beacon.visible = visible;
    }
  };

  // =========================================================================
  // 6. COLOSSAL CRYSTAL & 24K GOLD CHANDELIER OVERHEAD
  // =========================================================================
  const chandelier = createColossalChandelier(mats);
  chandelier.group.position.set(0, 10.6, 0.6);
  root.add(chandelier.group);

  const update = (dt: number, elapsed: number, blingLevel: number) => {
    chandelier.group.rotation.y += dt * 0.14;
    chandelier.group.position.y = 10.6 + Math.sin(elapsed * 0.9) * 0.08;
    const glowScale = 1.25 + blingLevel * 0.95 + Math.sin(elapsed * 3.1) * 0.12;
    chandelier.candleMat.color.setHex(0xffebaa).multiplyScalar(glowScale);
    chandelier.light.intensity = 6.5 + blingLevel * 7.5 + Math.sin(elapsed * 2.2) * 1.2;
    keystone.rotation.y = elapsed * 0.7;

    // Pulse drive-in wing pads & beacons
    for (const zone of WING_ZONES) {
      const pv = padVisuals.get(zone.id);
      if (!pv) continue;
      const isHot = highlightedZoneId === zone.id;
      const pulse = isHot ? 1.08 + Math.sin(elapsed * 10) * 0.08 : 1.0 + Math.sin(elapsed * 3) * 0.03;
      pv.ring.scale.setScalar(pulse);
      pv.mat.color.setHex(zone.accentHex).multiplyScalar(isHot ? 2.4 : 1.2);
      pv.beacon.rotation.y = elapsed * (isHot ? 4.5 : 1.6);
      pv.beacon.position.y = 5.2 + Math.sin(elapsed * 2.5) * 0.35;
      pv.light.intensity = isHot ? 14 : 7;
    }

    // Spin & respawn courtyard gold coins
    for (const c of courtyardCoins) {
      if (c.respawnTimer > 0) {
        c.respawnTimer -= dt;
        if (c.respawnTimer <= 0) {
          c.mesh.visible = true;
        }
      } else {
        c.mesh.rotation.y += dt * 2.6;
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 3 + c.mesh.position.x) * 0.16;
      }
    }
  };

  return {
    group: root,
    collectCourtyardCoins,
    highlightZone,
    setBeaconsVisible,
    update,
  };
}
