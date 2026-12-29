import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';
import { PALACE_RADIUS } from '../games/types';

export interface GoldCarController {
  group: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  position: THREE.Vector3;
  heading: number;
  speed: number;
  isBoosting: boolean;
  setControls: (input: {
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;
    boost: boolean;
  }) => void;
  resetToPlaza: () => void;
  getChaseCamera: (outPos: THREE.Vector3, outLook: THREE.Vector3) => void;
  update: (dt: number, elapsed: number, drivingActive: boolean) => void;
}

function createCanvasPlaque(
  text: string,
  sub: string,
  w = 320,
  h = 110,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#180504';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 8;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  ctx.fillStyle = '#fff0a8';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, sub ? h * 0.42 : h * 0.52);

  if (sub) {
    ctx.fillStyle = '#f2c94c';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(sub, w / 2, h * 0.78);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an absurdly caricatured Golden Mafia-Sheikh Driver:
 * White silk ghutra + gleaming 24K double agal crown, giant sunglasses, huge mustache,
 * chunky dollar-sign gold chain, and a glowing cigar puffing golden smoke!
 */
function createCaricatureDonDriver(mats: LuxuryMaterials): {
  group: THREE.Group;
  cigarGlow: THREE.Mesh;
} {
  const g = new THREE.Group();

  // Velvet robe / tuxedo shoulders
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.52, 16), mats.crimsonVelvet);
  robe.position.y = 0.26;
  g.add(robe);

  // Ridiculously thick 24K gold Cuban link chain across chest
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 10, 24), mats.goldMirror);
  chain.position.set(0, 0.36, 0.14);
  chain.rotation.x = 0.5;
  g.add(chain);

  const medallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mats.diamondCrystal);
  medallion.position.set(0, 0.22, 0.25);
  g.add(medallion);

  // Oversized caricature head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 18), mats.goldBrushed);
  head.position.y = 0.66;
  g.add(head);

  // Flowing white silk ghutra headdress draped over head & shoulders
  const silkMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf0,
    roughness: 0.45,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xffe8a3),
  });
  const ghutraTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    silkMat,
  );
  ghutraTop.position.y = 0.68;
  g.add(ghutraTop);

  const ghutraBack = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.29, 0.48, 16, 1, false, Math.PI * 0.55, Math.PI * 0.9), silkMat);
  ghutraBack.position.set(0, 0.48, -0.02);
  g.add(ghutraBack);

  // Double-stacked 24K GOLD AGAL headband + mini crown jewel!
  const agal1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 24), mats.goldMirror);
  agal1.rotation.x = Math.PI / 2;
  agal1.position.y = 0.81;
  g.add(agal1);

  const agal2 = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 10, 24), mats.goldBaroque);
  agal2.rotation.x = Math.PI / 2;
  agal2.position.y = 0.86;
  g.add(agal2);

  const headRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mats.rubyGem);
  headRuby.position.set(0, 0.84, 0.22);
  g.add(headRuby);

  // Massive oversized gold-rimmed Mafia aviator sunglasses
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x050505,
    metalness: 0.9,
    roughness: 0.05,
  });
  for (const sx of [-0.085, 0.085]) {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.05), lensMat);
    lens.position.set(sx, 0.67, 0.19);
    g.add(lens);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.105, 0.035), mats.goldMirror);
    frame.position.set(sx, 0.67, 0.18);
    g.add(frame);
  }

  // Enormous dramatic handlebar mustache
  const stacheMat = new THREE.MeshStandardMaterial({ color: 0x160e08, roughness: 0.8 });
  for (const dir of [-1, 1]) {
    const half = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 8), stacheMat);
    half.position.set(dir * 0.09, 0.57, 0.2);
    half.rotation.z = dir * -1.35;
    g.add(half);
  }

  // Giant Cuban Cigar sticking out of mouth with glowing ember tip!
  const cigar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0x4a250b, roughness: 0.8 }),
  );
  cigar.rotation.x = Math.PI / 2;
  cigar.rotation.z = -0.25;
  cigar.position.set(0.11, 0.54, 0.26);
  g.add(cigar);

  const cigarGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff5500).multiplyScalar(2.8) }),
  );
  cigarGlow.position.set(0.14, 0.54, 0.38);
  g.add(cigarGlow);

  return { group: g, cigarGlow };
}

/**
 * Builds a 24K Solid-Gold Pet Cheetah riding shotgun in tiny aviator sunglasses & a ruby collar!
 */
function createPassengerGoldCheetah(mats: LuxuryMaterials): THREE.Group {
  const c = new THREE.Group();

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.45, 14), mats.goldMirror);
  body.position.y = 0.24;
  c.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), mats.goldMirror);
  head.position.set(0, 0.56, 0.06);
  c.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.14), mats.goldBaroque);
  snout.position.set(0, 0.52, 0.2);
  c.add(snout);

  // Cute gold cat ears
  for (const ex of [-0.11, 0.11]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 6), mats.goldMirror);
    ear.position.set(ex, 0.72, 0.04);
    c.add(ear);
  }

  // Tiny badass sunglasses on the cheetah!!
  const shades = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.065, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x050505 }),
  );
  shades.position.set(0, 0.58, 0.18);
  c.add(shades);

  // Ruby studded diamond collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 10, 20), mats.rubyGem);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.42, 0.03);
  c.add(collar);

  return c;
}

export function buildGoldPalaceCar(mats: LuxuryMaterials): GoldCarController {
  const root = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];

  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  // =========================================================================
  // 1. STRETCHED 24K SOLID-GOLD "HABIBI DON-MOBILE" ROLLS-PHANTOM CHASSIS
  // =========================================================================
  const chassisLower = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.36, 5.1), mats.goldBaroque);
  chassisLower.position.set(0, 0.44, 0);
  chassisLower.castShadow = true;
  bodyTilt.add(chassisLower);
  interactiveMeshes.push(chassisLower);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.48, 2.25), mats.goldMirror);
  hood.position.set(0, 0.8, 1.38);
  hood.castShadow = true;
  bodyTilt.add(hood);
  interactiveMeshes.push(hood);

  const hoodRidge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 2.15), mats.goldBaroque);
  hoodRidge.position.set(0, 1.06, 1.35);
  bodyTilt.add(hoodRidge);

  const trunk = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.5, 1.45), mats.goldMirror);
  trunk.position.set(0, 0.81, -1.78);
  trunk.castShadow = true;
  bodyTilt.add(trunk);
  interactiveMeshes.push(trunk);

  for (const sx of [-0.95, 0.95]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 1.56), mats.goldMirror);
    door.position.set(sx, 0.8, -0.32);
    bodyTilt.add(door);
    interactiveMeshes.push(door);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 4.7), mats.goldMirror);
    trim.position.set(sx * 1.12, 0.62, 0.02);
    bodyTilt.add(trim);
  }

  // Towering Vertical Pantheon 24K Gold Grille!
  const grilleBase = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.72, 0.18), mats.goldBaroque);
  grilleBase.position.set(0, 0.71, 2.54);
  bodyTilt.add(grilleBase);

  for (let i = -4; i <= 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.64, 0.22), mats.goldMirror);
    slat.position.set(i * 0.135, 0.71, 2.56);
    bodyTilt.add(slat);
  }

  // GIANT 24K SOLID-GOLD OIL-BARON BULL HORNS MOUNTED ON THE HOOD!!
  for (const dir of [-1, 1]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.06, 2.38),
      new THREE.Vector3(dir * 0.55, 1.15, 2.48),
      new THREE.Vector3(dir * 1.22, 1.38, 2.42),
      new THREE.Vector3(dir * 1.52, 1.72, 2.28),
    ]);
    const horn = new THREE.Mesh(
      new THREE.TubeGeometry(hornCurve, 18, 0.075, 10, false),
      mats.goldMirror,
    );
    bodyTilt.add(horn);
  }

  // Spinning Miniature Imperial Crown Hood Ornament ("Spirit of 201")
  const hoodCrown = new THREE.Group();
  hoodCrown.position.set(0, 1.24, 2.38);
  bodyTilt.add(hoodCrown);

  const ornamentRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 24), mats.goldMirror);
  ornamentRing.rotation.x = Math.PI / 2;
  hoodCrown.add(ornamentRing);

  const ornamentGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), mats.diamondCrystal);
  ornamentGem.position.y = 0.13;
  hoodCrown.add(ornamentGem);

  // MINIATURE SOLID-GOLD TOILET MOUNTED ON THE TRUNK LIKE AN ABSURD SPOILER!!
  const trunkToilet = new THREE.Group();
  trunkToilet.position.set(0, 1.08, -1.92);
  trunkToilet.rotation.y = Math.PI; // Faces backward so you stare at it in chase camera!
  bodyTilt.add(trunkToilet);

  const ttBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.42, 18), mats.goldMirror);
  ttBowl.position.y = 0.21;
  trunkToilet.add(ttBowl);
  const ttRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 10, 24), mats.goldMirror);
  ttRim.rotation.x = Math.PI / 2;
  ttRim.position.y = 0.42;
  trunkToilet.add(ttRim);
  const ttTank = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.22), mats.goldBaroque);
  ttTank.position.set(0, 0.56, -0.26);
  trunkToilet.add(ttTank);
  const ttRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mats.rubyGem);
  ttRuby.position.set(0, 0.92, -0.26);
  trunkToilet.add(ttRuby);

  // Slanted gold-framed windshield
  const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.58, 0.08), mats.goldMirror);
  wsFrame.position.set(0, 1.26, 0.44);
  wsFrame.rotation.x = -0.34;
  bodyTilt.add(wsFrame);

  const wsGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.46, 0.1),
    new THREE.MeshPhysicalMaterial({
      color: 0xffe8a3,
      roughness: 0.05,
      metalness: 0.25,
      transparent: true,
      opacity: 0.42,
    }),
  );
  wsGlass.position.set(0, 1.26, 0.44);
  wsGlass.rotation.x = -0.34;
  bodyTilt.add(wsGlass);

  // =========================================================================
  // 2. VELVET CABIN + CARICATURE DON-SHEIKH DRIVER + PET GOLD CHEETAH!
  // =========================================================================
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.12, 1.54), mats.crimsonVelvet);
  cabinFloor.position.set(0, 0.58, -0.34);
  bodyTilt.add(cabinFloor);

  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.26, 0.68), mats.crimsonVelvet);
  seatBase.position.set(0, 0.76, -0.7);
  bodyTilt.add(seatBase);

  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.66, 0.22), mats.crimsonVelvet);
  seatBack.position.set(0, 1.12, -0.98);
  seatBack.rotation.x = -0.15;
  bodyTilt.add(seatBack);

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 10, 24), mats.goldMirror);
  steeringWheel.position.set(0.45, 1.07, 0.06);
  steeringWheel.rotation.x = 0.45;
  bodyTilt.add(steeringWheel);

  const driver = createCaricatureDonDriver(mats);
  driver.group.position.set(0.45, 0.88, -0.58);
  bodyTilt.add(driver.group);

  const cheetah = createPassengerGoldCheetah(mats);
  cheetah.position.set(-0.46, 0.88, -0.54);
  bodyTilt.add(cheetah);

  // Neon-gold roof rollbar banner reading "201 ★ HABIBI ★ DON"
  const rollbar = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.055, 10, 32, Math.PI),
    mats.goldMirror,
  );
  rollbar.position.set(0, 1.08, -1.08);
  bodyTilt.add(rollbar);

  const bannerPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.34, 0.08),
    new THREE.MeshBasicMaterial({
      map: createCanvasPlaque('201 ★ HABIBI', 'THE GOLD DON', 360, 96),
    }),
  );
  bannerPlaque.position.set(0, 2.04, -1.08);
  bodyTilt.add(bannerPlaque);

  // =========================================================================
  // 3. HEADLIGHTS, TAILLIGHTS, LICENSE PLATE, UNDERGLOW & CHAMPAGNE NITRO
  // =========================================================================
  const headlightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xfff5cc).multiplyScalar(2.4),
  });
  const taillightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff1838).multiplyScalar(2.4),
  });

  for (const sx of [-0.78, 0.78]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.1), headlightMat);
    hl.position.set(sx, 0.76, 2.54);
    bodyTilt.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.1), taillightMat);
    tl.position.set(sx, 0.78, -2.52);
    bodyTilt.add(tl);
  }

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.2, 0.28), mats.goldMirror);
  frontBumper.position.set(0, 0.34, 2.58);
  bodyTilt.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.2, 0.28), mats.goldMirror);
  rearBumper.position.set(0, 0.34, -2.58);
  bodyTilt.add(rearBumper);

  const rearPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.28),
    new THREE.MeshBasicMaterial({ map: createCanvasPlaque('201 DON', '', 256, 96) }),
  );
  rearPlate.position.set(0, 0.6, -2.57);
  rearPlate.rotation.y = Math.PI;
  bodyTilt.add(rearPlate);

  const nitroFlames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffd24c).multiplyScalar(3.2),
    transparent: true,
    opacity: 0,
  });

  for (const sx of [-0.56, 0.56]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.42, 12), mats.goldMirror);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(sx, 0.34, -2.66);
    bodyTilt.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.1, 10), flameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(sx, 0.34, -3.28);
    bodyTilt.add(flame);
    nitroFlames.push(flame);
  }

  const underglow = new THREE.PointLight(0xffcb38, 5.2, 10, 1.5);
  underglow.position.set(0, 0.26, 0);
  root.add(underglow);

  // =========================================================================
  // 4. 4 OVERSIZED 24K SPINNING GOLD WHEELS WITH RUBY HUBS
  // =========================================================================
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x101010,
    roughness: 0.72,
    metalness: 0.15,
  });

  const wheelSpinners: THREE.Group[] = [];
  const frontWheelSteerPivots: THREE.Group[] = [];

  const wheelCoords: Array<{ x: number; z: number; front: boolean }> = [
    { x: -1.1, z: 1.62, front: true },
    { x: 1.1, z: 1.62, front: true },
    { x: -1.1, z: -1.62, front: false },
    { x: 1.1, z: -1.62, front: false },
  ];

  for (const wc of wheelCoords) {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wc.x, 0.46, wc.z);
    root.add(steerPivot);
    if (wc.front) frontWheelSteerPivots.push(steerPivot);

    const spinGroup = new THREE.Group();
    steerPivot.add(spinGroup);
    wheelSpinners.push(spinGroup);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 24), tireMat);
    tire.rotation.z = Math.PI / 2;
    spinGroup.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.36, 18), mats.goldMirror);
    rim.rotation.z = Math.PI / 2;
    spinGroup.add(rim);

    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.58), mats.goldBaroque);
      spoke.rotation.x = (s / 4) * Math.PI;
      spinGroup.add(spoke);
    }

    const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mats.rubyGem);
    hub.position.x = wc.x < 0 ? -0.19 : 0.19;
    spinGroup.add(hub);
  }

  // =========================================================================
  // 5. ARCADE DRIVING PHYSICS
  // =========================================================================
  const position = new THREE.Vector3(0, 0, 10.2);
  let heading = Math.PI;
  let speed = 0;
  let steerVisual = 0;
  let isBoosting = false;

  const inputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    boost: false,
  };

  root.position.copy(position);
  root.rotation.y = heading;

  const setControls = (input: typeof inputState) => {
    inputState.forward = input.forward;
    inputState.backward = input.backward;
    inputState.left = input.left;
    inputState.right = input.right;
    inputState.boost = input.boost;
  };

  const resetToPlaza = () => {
    position.set(0, 0, 10.2);
    heading = Math.PI;
    speed = 0;
    root.position.copy(position);
    root.rotation.y = heading;
  };

  const getChaseCamera = (outPos: THREE.Vector3, outLook: THREE.Vector3) => {
    const backDist = isBoosting ? 10.4 : 9.2;
    const height = isBoosting ? 4.5 : 4.9;
    const sinH = Math.sin(heading);
    const cosH = Math.cos(heading);
    outPos.set(position.x - sinH * backDist, height, position.z - cosH * backDist);
    outLook.set(position.x + sinH * 5.2, 2.0, position.z + cosH * 5.2);
  };

  const obstacles: Array<{ x: number; z: number; r: number }> = [
    { x: 0, z: 2.3, r: 3.35 },
    { x: 0, z: -7.5, r: 4.8 },
  ];

  const update = (dt: number, elapsed: number, drivingActive: boolean) => {
    const safeDt = Math.min(dt, 0.05);

    hoodCrown.rotation.y = elapsed * 2.4;
    ttRuby.rotation.y = elapsed * 2.8;
    // Cheetah head-bobs proudly to the penthouse bassline!
    cheetah.rotation.z = Math.sin(elapsed * 5.5) * 0.09;
    driver.group.position.y = 0.88 + Math.abs(Math.sin(elapsed * 5.5)) * 0.03;
    driver.cigarGlow.scale.setScalar(0.85 + Math.sin(elapsed * 9) * 0.25);

    if (drivingActive) {
      isBoosting = inputState.boost && (inputState.forward || Math.abs(speed) > 1.5);
      const maxSpeed = isBoosting ? 29 : 18.5;
      const accel = isBoosting ? 36 : 22;

      if (inputState.forward) {
        speed += accel * safeDt;
      } else if (inputState.backward) {
        speed -= 18 * safeDt;
      } else {
        speed *= Math.pow(0.18, safeDt);
        if (Math.abs(speed) < 0.08) speed = 0;
      }

      speed = Math.max(-9, Math.min(maxSpeed, speed));

      const steerInput = (inputState.left ? 1 : 0) - (inputState.right ? 1 : 0);
      steerVisual += (steerInput * 0.42 - steerVisual) * Math.min(1, safeDt * 10);

      if (Math.abs(speed) > 0.15) {
        const dirSign = speed >= 0 ? 1 : -1;
        const turnFactor = Math.min(1, Math.abs(speed) / 4.5);
        heading += steerInput * 2.4 * turnFactor * dirSign * safeDt;
      }

      position.x += Math.sin(heading) * speed * safeDt;
      position.z += Math.cos(heading) * speed * safeDt;

      const distFromCenter = Math.hypot(position.x, position.z);
      const maxR = PALACE_RADIUS - 3.6;
      if (distFromCenter > maxR) {
        const scale = maxR / distFromCenter;
        position.x *= scale;
        position.z *= scale;
        speed *= 0.65;
      }

      for (const obs of obstacles) {
        const dx = position.x - obs.x;
        const dz = position.z - obs.z;
        const d = Math.hypot(dx, dz);
        const minD = obs.r + 1.55;
        if (d < minD && d > 0.001) {
          position.x = obs.x + (dx / d) * minD;
          position.z = obs.z + (dz / d) * minD;
          speed *= 0.8;
        }
      }

      bodyTilt.rotation.z = -steerVisual * Math.min(1, Math.abs(speed) / 14) * 0.16;
      bodyTilt.rotation.x = isBoosting ? -0.06 : -speed * 0.002;
    } else {
      isBoosting = false;
      speed *= Math.pow(0.08, safeDt);
      steerVisual *= Math.pow(0.1, safeDt);
      bodyTilt.rotation.z *= 0.9;
      bodyTilt.rotation.x *= 0.9;
    }

    root.position.copy(position);
    root.rotation.y = heading;

    const wheelDelta = (speed * safeDt) / 0.46;
    for (const w of wheelSpinners) {
      w.rotation.x += wheelDelta;
    }
    for (const p of frontWheelSteerPivots) {
      p.rotation.y = steerVisual;
    }
    steeringWheel.rotation.z = -steerVisual * 2.2;

    flameMat.opacity = isBoosting ? 0.82 + Math.sin(elapsed * 45) * 0.18 : 0;
    for (const f of nitroFlames) {
      f.scale.y = isBoosting ? 1.0 + Math.random() * 0.7 : 0.01;
    }
    underglow.intensity = isBoosting ? 10.0 : 4.8 + Math.sin(elapsed * 3) * 0.7;
  };

  return {
    group: root,
    interactiveMeshes,
    position,
    get heading() {
      return heading;
    },
    get speed() {
      return speed;
    },
    get isBoosting() {
      return isBoosting;
    },
    setControls,
    resetToPlaza,
    getChaseCamera,
    update,
  };
}
