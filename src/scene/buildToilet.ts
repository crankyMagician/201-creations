import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';

export interface RoyalToiletController {
  group: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  bowlWorldPosition: () => THREE.Vector3;
  flush: () => void;
  toggleLid: () => void;
  isLidOpen: () => boolean;
  update: (dt: number, elapsed: number) => void;
}

/**
 * Helper to create a royal baroque mini-crown (used on top of the toilet tank AND reused conceptually).
 */
function createMiniCrown(mats: LuxuryMaterials, scale = 1): THREE.Group {
  const crown = new THREE.Group();

  // Base circlet band
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.24 * scale, 0.045 * scale, 16, 36),
    mats.goldMirror,
  );
  band.rotation.x = Math.PI / 2;
  crown.add(band);

  // Crimson velvet inner cap
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.21 * scale, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.crimsonVelvet,
  );
  cap.position.y = 0.02 * scale;
  crown.add(cap);

  // 8 ornate golden fleur-de-lis spikes with ruby & diamond tips
  const spikeCount = 8;
  for (let i = 0; i < spikeCount; i++) {
    const a = (i / spikeCount) * Math.PI * 2;
    const spikeGroup = new THREE.Group();
    spikeGroup.rotation.y = a;

    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.042 * scale, 0.22 * scale, 8),
      mats.goldMirror,
    );
    spike.position.set(0.22 * scale, 0.12 * scale, 0);
    spike.rotation.z = -0.18;
    spikeGroup.add(spike);

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.036 * scale, 0),
      i % 2 === 0 ? mats.rubyGem : mats.diamondCrystal,
    );
    gem.position.set(0.24 * scale, 0.24 * scale, 0);
    spikeGroup.add(gem);

    crown.add(spikeGroup);
  }

  // Top orb + cross finial
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055 * scale, 16, 16), mats.goldMirror);
  orb.position.y = 0.27 * scale;
  crown.add(orb);

  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.024 * scale, 0.14 * scale, 0.024 * scale),
    mats.goldMirror,
  );
  crossV.position.y = 0.37 * scale;
  crown.add(crossV);

  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.1 * scale, 0.024 * scale, 0.024 * scale),
    mats.goldMirror,
  );
  crossH.position.y = 0.39 * scale;
  crown.add(crossH);

  return crown;
}

export function buildRoyalGoldToilet(mats: LuxuryMaterials): RoyalToiletController {
  const root = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];

  // =========================================================================
  // 1. ROTATING TIERED BLACK-AND-GOLD MARBLE PEDESTAL
  // =========================================================================
  const pedestalBase = new THREE.Group();
  root.add(pedestalBase);

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.26, 48), mats.blackMarble);
  tier1.position.y = 0.13;
  tier1.receiveShadow = true;
  pedestalBase.add(tier1);

  const tier1Rim = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.055, 16, 64), mats.goldMirror);
  tier1Rim.rotation.x = Math.PI / 2;
  tier1Rim.position.y = 0.26;
  pedestalBase.add(tier1Rim);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.34, 48), mats.blackMarble);
  tier2.position.y = 0.43;
  tier2.receiveShadow = true;
  pedestalBase.add(tier2);

  const tier2RimTop = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.05, 16, 64), mats.goldMirror);
  tier2RimTop.rotation.x = Math.PI / 2;
  tier2RimTop.position.y = 0.6;
  pedestalBase.add(tier2RimTop);

  // Glowing golden underglow ring around pedestal
  const glowRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffcc40).multiplyScalar(1.35),
  });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.018, 12, 64), glowRingMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 0.29;
  pedestalBase.add(glowRing);

  // Red carpet circular mat right under the gold throne
  const carpetMat = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.58, 0.035, 48),
    mats.crimsonVelvet,
  );
  carpetMat.position.y = 0.615;
  pedestalBase.add(carpetMat);

  const carpetTrim = new THREE.Mesh(new THREE.TorusGeometry(1.57, 0.028, 12, 64), mats.goldBaroque);
  carpetTrim.rotation.x = Math.PI / 2;
  carpetTrim.position.y = 0.63;
  pedestalBase.add(carpetTrim);

  // =========================================================================
  // 2. GOLD STANCHIONS & CRIMSON VELVET VIP ROPES
  // =========================================================================
  const stanchionCount = 6;
  const stanchionRadius = 2.68;
  const stanchionTops: THREE.Vector3[] = [];

  for (let i = 0; i < stanchionCount; i++) {
    const angle = (i / stanchionCount) * Math.PI * 2 + Math.PI / 6;
    const sx = Math.cos(angle) * stanchionRadius;
    const sz = Math.sin(angle) * stanchionRadius;

    const postGroup = new THREE.Group();
    postGroup.position.set(sx, 0, sz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.09, 24), mats.goldMirror);
    base.position.y = 0.045;
    postGroup.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.15, 16), mats.goldMirror);
    pole.position.y = 0.65;
    postGroup.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 20), mats.goldMirror);
    finial.position.y = 1.28;
    postGroup.add(finial);

    root.add(postGroup);
    stanchionTops.push(new THREE.Vector3(sx, 1.16, sz));
  }

  // Draped crimson velvet ropes between posts (leave front-most gap slightly open or connect all 6 — VIP locked!)
  for (let i = 0; i < stanchionCount; i++) {
    const a = stanchionTops[i];
    const b = stanchionTops[(i + 1) % stanchionCount];
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 0.34;
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    const rope = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.042, 12, false),
      mats.crimsonVelvet,
    );
    root.add(rope);
  }

  // =========================================================================
  // 3. THE SOLID 24K GOLD TOILET (ON ROTATING TURNTABLE)
  // =========================================================================
  const turntable = new THREE.Group();
  turntable.position.y = 0.63;
  turntable.rotation.y = -0.35; // Heroic 3/4 angle facing the visitor on approach
  root.add(turntable);

  const toiletGroup = new THREE.Group();
  turntable.add(toiletGroup);

  // 3A. Sculpted Baroque Pedestal & Bowl (LatheGeometry, stretched slightly oval in Z)
  const bowlProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.48, 0.08),
    new THREE.Vector2(0.38, 0.14),
    new THREE.Vector2(0.28, 0.28),
    new THREE.Vector2(0.26, 0.44),
    new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.49, 0.76),
    new THREE.Vector2(0.55, 0.96),
    new THREE.Vector2(0.57, 1.08),
    new THREE.Vector2(0.51, 1.11),
    // Hollow inner bowl descending down
    new THREE.Vector2(0.44, 1.07),
    new THREE.Vector2(0.39, 0.86),
    new THREE.Vector2(0.24, 0.62),
    new THREE.Vector2(0.11, 0.48),
    new THREE.Vector2(0.01, 0.47),
  ];

  const bowlGeo = new THREE.LatheGeometry(bowlProfile, 48);
  const bowlMesh = new THREE.Mesh(bowlGeo, mats.goldMirror);
  bowlMesh.scale.set(0.95, 1.0, 1.24); // Classic elongated luxury bowl!
  bowlMesh.position.set(0, 0, 0.14);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  toiletGroup.add(bowlMesh);
  interactiveMeshes.push(bowlMesh);

  // Ornate baroque molding rings around base & rim
  const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 16, 48), mats.goldBaroque);
  baseCollar.rotation.x = Math.PI / 2;
  baseCollar.scale.set(0.95, 1.22, 1.0);
  baseCollar.position.set(0, 0.05, 0.14);
  toiletGroup.add(baseCollar);

  const waistRing = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.036, 16, 48), mats.goldBaroque);
  waistRing.rotation.x = Math.PI / 2;
  waistRing.scale.set(0.95, 1.2, 1.0);
  waistRing.position.set(0, 0.45, 0.14);
  toiletGroup.add(waistRing);

  // 3B. Sculpted 24K Gold Toilet Seat (thick oval torus)
  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.075, 20, 48), mats.goldMirror);
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(0.96, 1.23, 0.55);
  seat.position.set(0, 1.135, 0.15);
  toiletGroup.add(seat);
  interactiveMeshes.push(seat);

  // Rear bridge connecting bowl to tank
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.34, 0.55), mats.goldBaroque);
  bridge.position.set(0, 0.94, -0.44);
  toiletGroup.add(bridge);

  // 3C. Hinged Solid-Gold Lid (opens & closes smoothly!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 1.18, -0.37);
  toiletGroup.add(lidPivot);

  const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.53, 0.06, 48), mats.goldMirror);
  lidDisc.scale.set(0.96, 1.0, 1.22);
  lidDisc.position.set(0, 0.03, 0.52);
  lidPivot.add(lidDisc);
  interactiveMeshes.push(lidDisc);

  // Ornate ruby-and-gold medallion embossed right on the lid
  const lidCrest = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 12, 32), mats.goldBaroque);
  lidCrest.rotation.x = Math.PI / 2;
  lidCrest.position.set(0, 0.068, 0.54);
  lidPivot.add(lidCrest);

  const lidRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mats.rubyGem);
  lidRuby.scale.set(1, 0.45, 1.3);
  lidRuby.position.set(0, 0.075, 0.54);
  lidPivot.add(lidRuby);

  // Gold hinge cylinders
  for (const hx of [-0.22, 0.22]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 16), mats.goldMirror);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(hx, 0, 0);
    lidPivot.add(hinge);
  }

  // Start with the lid heroically OPEN at ~76° so you can see the shimmering golden water inside!
  let lidOpen = true;
  let lidAngle = -1.32;
  lidPivot.rotation.x = lidAngle;

  // 3D. Baroque Gold Cistern / Tank
  const tankGroup = new THREE.Group();
  tankGroup.position.set(0, 1.52, -0.58);
  toiletGroup.add(tankGroup);

  const tankBody = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.94, 0.46), mats.goldMirror);
  tankBody.castShadow = true;
  tankGroup.add(tankBody);
  interactiveMeshes.push(tankBody);

  // Fluted corner pilasters on tank
  for (const px of [-0.51, 0.51]) {
    for (const pz of [-0.22, 0.22]) {
      const pilaster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.052, 0.94, 12),
        mats.goldBaroque,
      );
      pilaster.position.set(px, 0, pz);
      tankGroup.add(pilaster);
    }
  }

  // Stepped baroque tank crown lid
  const tankCap1 = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.56), mats.goldBaroque);
  tankCap1.position.y = 0.5;
  tankGroup.add(tankCap1);

  const tankCap2 = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.44), mats.goldMirror);
  tankCap2.position.y = 0.57;
  tankGroup.add(tankCap2);

  // Diamond-ringed crest medallion on front of the tank
  const tankFrame = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.028, 14, 32), mats.goldBaroque);
  tankFrame.position.set(0, 0.06, 0.24);
  tankGroup.add(tankFrame);

  const tankRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mats.rubyGem);
  tankRuby.scale.set(1, 1.25, 0.5);
  tankRuby.position.set(0, 0.06, 0.25);
  tankGroup.add(tankRuby);

  // 8 sparkling diamond studs around the tank medallion
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), mats.diamondCrystal);
    d.position.set(Math.cos(a) * 0.2, 0.06 + Math.sin(a) * 0.2, 0.265);
    tankGroup.add(d);
  }

  // Mini 24K Jeweled Imperial Crown perched absurdly on top of the toilet tank!
  const tankCrown = createMiniCrown(mats, 0.92);
  tankCrown.position.set(0, 0.65, 0);
  tankGroup.add(tankCrown);

  // 3E. Animated Side Flush Lever (with diamond knob!)
  const handlePivot = new THREE.Group();
  handlePivot.position.set(0.54, 0.28, 0.08);
  tankGroup.add(handlePivot);

  const handleMount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.075, 0.06, 16),
    mats.goldBaroque,
  );
  handleMount.rotation.z = Math.PI / 2;
  handlePivot.add(handleMount);

  const handleArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.025, 0.24, 12),
    mats.goldMirror,
  );
  handleArm.rotation.x = Math.PI / 2;
  handleArm.position.set(0.06, 0, 0.12);
  handlePivot.add(handleArm);

  const handleDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), mats.diamondCrystal);
  handleDiamond.position.set(0.06, 0, 0.26);
  handlePivot.add(handleDiamond);
  interactiveMeshes.push(handleArm, handleDiamond);

  // 3F. Shimmering Liquid Gold Water Vortex inside the bowl!
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffd23f),
    emissive: new THREE.Color(0xffa800),
    emissiveIntensity: 0.75,
    metalness: 0.85,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.92,
  });
  const waterGroup = new THREE.Group();
  waterGroup.position.set(0, 0.78, 0.14);
  toiletGroup.add(waterGroup);

  const waterSurface = new THREE.Mesh(new THREE.CircleGeometry(0.34, 36), waterMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.scale.set(0.95, 1.24, 1);
  waterGroup.add(waterSurface);

  // Swirling spiral rings inside the bowl that spin furiously during a flush
  const swirlRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.11 + i * 0.085, 0.014, 10, 32, Math.PI * 1.45),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xfff1a8).multiplyScalar(2.0),
      }),
    );
    r.rotation.x = Math.PI / 2;
    r.rotation.z = i * 2.1;
    r.position.y = 0.015 + i * 0.008;
    waterGroup.add(r);
    swirlRings.push(r);
  }

  // 3G. Ornate 24K Gold Toilet Paper Stand right next to the throne (with GOLD toilet paper!)
  const tpStand = new THREE.Group();
  tpStand.position.set(-0.98, 0, 0.22);
  tpStand.rotation.y = 0.4;
  turntable.add(tpStand);

  const tpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 24), mats.goldMirror);
  tpBase.position.y = 0.04;
  tpStand.add(tpBase);

  const tpPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.02, 16), mats.goldMirror);
  tpPole.position.y = 0.55;
  tpStand.add(tpPole);

  const tpArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 12), mats.goldBaroque);
  tpArm.rotation.z = Math.PI / 2;
  tpArm.position.set(0.14, 0.98, 0);
  tpStand.add(tpArm);

  // Solid 24K Foil Toilet Paper Roll!
  const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 24), mats.goldBrushed);
  tpRoll.rotation.z = Math.PI / 2;
  tpRoll.position.set(0.14, 0.98, 0);
  tpStand.add(tpRoll);

  // Hanging sheet of gold-leaf toilet paper
  const tpSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.28, 0.012),
    mats.goldBrushed,
  );
  tpSheet.position.set(0.14, 0.84, 0.11);
  tpStand.add(tpSheet);

  const tpFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mats.diamondCrystal);
  tpFinial.position.set(0, 1.1, 0);
  tpStand.add(tpFinial);

  // Dedicated warm golden spotlight illuminating the toilet from above
  const throneSpot = new THREE.PointLight(0xffd76a, 3.6, 9, 1.6);
  throneSpot.position.set(0.4, 3.6, 1.6);
  root.add(throneSpot);

  // =========================================================================
  // 4. ANIMATION STATE (FLUSHING, LID, TURNTABLE SPIN)
  // =========================================================================
  let flushTimer = 0;
  let flushIntensity = 0;

  const flush = () => {
    flushTimer = 3.2; // 3.2 seconds of absurd golden flush drama
    if (!lidOpen) {
      lidOpen = true; // Pop the lid open so you see the golden vortex!
    }
  };

  const toggleLid = () => {
    lidOpen = !lidOpen;
  };

  const bowlWorldPosition = () => {
    const pos = new THREE.Vector3();
    waterGroup.getWorldPosition(pos);
    return pos;
  };

  const update = (dt: number, elapsed: number) => {
    // Smooth majestic turntable spin (spins slightly faster during flush!)
    const spinSpeed = 0.16 + flushIntensity * 0.85;
    turntable.rotation.y += dt * spinSpeed;

    // Subtle floating crown bob on tank
    tankCrown.rotation.y = elapsed * 0.8;
    tankCrown.position.y = 0.65 + Math.sin(elapsed * 2.4) * 0.03;

    // Lid open/close spring
    const targetLidAngle = lidOpen ? -1.34 : 0.0;
    lidAngle += (targetLidAngle - lidAngle) * Math.min(1, dt * 7);
    lidPivot.rotation.x = lidAngle;

    // Flush animation
    if (flushTimer > 0) {
      flushTimer = Math.max(0, flushTimer - dt);
      flushIntensity = Math.min(1, flushTimer / 0.8);
    } else {
      flushIntensity = Math.max(0, flushIntensity - dt * 2.5);
    }

    // Press flush lever down at start of flush
    const leverPress = flushTimer > 2.4 ? Math.sin(((3.2 - flushTimer) / 0.8) * Math.PI) : 0;
    handlePivot.rotation.x = leverPress * 0.72;

    // Swirl golden water rings & glow intensely during flush
    const swirlSpeed = 1.4 + flushIntensity * 14.0;
    swirlRings.forEach((ring, idx) => {
      ring.rotation.z -= dt * swirlSpeed * (1 + idx * 0.25);
      const pulse = 1 + Math.sin(elapsed * 8 + idx) * 0.08 * flushIntensity;
      ring.scale.set(pulse, pulse, 1);
    });

    waterMat.emissiveIntensity = 0.45 + flushIntensity * 1.15 + Math.sin(elapsed * 4) * 0.1;
    waterGroup.position.y = 0.78 + Math.sin(elapsed * 3) * 0.012 + flushIntensity * 0.06;
    throneSpot.intensity = 3.2 + flushIntensity * 4.5 + Math.sin(elapsed * 2.5) * 0.5;
  };

  return {
    group: root,
    interactiveMeshes,
    bowlWorldPosition,
    flush,
    toggleLid,
    isLidOpen: () => lidOpen,
    update,
  };
}
