import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';
import { LuxuryAudioEngine } from '../audio/luxuryAudio';
import { MinigameContext, MinigameController, WING_ZONES, formatGoldCash } from './types';

interface FallingSlice {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
}

export function createStackerMinigame(
  mats: LuxuryMaterials,
  audio: LuxuryAudioEngine,
  ctx: MinigameContext,
  hudEl: HTMLElement,
): MinigameController {
  const zone = WING_ZONES.find((z) => z.id === 'stacker')!;
  const root = new THREE.Group();
  root.position.copy(zone.position);
  root.rotation.y = Math.atan2(-zone.position.x, -zone.position.z);

  // =========================================================================
  // 1. BURJ 201 OCTAGONAL FOUNDATION PLINTH
  // =========================================================================
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.7, 4.2), mats.blackMarble);
  plinth.position.set(0, 0.6, -0.8);
  root.add(plinth);

  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.12, 4.36), mats.goldMirror);
  plinthTrim.position.set(0, 0.96, -0.8);
  root.add(plinthTrim);

  const towerGroup = new THREE.Group();
  towerGroup.position.set(0, 1.02, -0.8);
  root.add(towerGroup);

  const debrisGroup = new THREE.Group();
  debrisGroup.position.set(0, 1.02, -0.8);
  root.add(debrisGroup);

  // =========================================================================
  // 2. STACKER STATE
  // =========================================================================
  const SLAB_HEIGHT = 0.48;
  const BASE_SIZE = 3.4;

  const placedSlabs: THREE.Mesh[] = [];
  const fallingSlices: FallingSlice[] = [];

  let activeSlab: THREE.Mesh | null = null;
  let playing = false;
  let gameOver = false;
  let floors = 0;
  let perfectStreak = 0;
  let earnedCash = 0;

  // Dimensions & center of top placed slab
  let topX = 0;
  let topZ = 0;
  let topW = BASE_SIZE;
  let topD = BASE_SIZE;

  // Active gliding slab state
  let glideAxis: 'x' | 'z' = 'x';
  let glidePos = -4.5;
  let glideDir = 1;
  let glideSpeed = 4.2;

  const slabMaterials = [mats.goldMirror, mats.goldBaroque, mats.roseGold, mats.goldBrushed];

  const clearTower = () => {
    for (const s of placedSlabs) towerGroup.remove(s);
    placedSlabs.length = 0;
    if (activeSlab) {
      towerGroup.remove(activeSlab);
      activeSlab = null;
    }
    for (const d of fallingSlices) debrisGroup.remove(d.mesh);
    fallingSlices.length = 0;
  };

  const spawnNextSlab = () => {
    glideAxis = floors % 2 === 0 ? 'x' : 'z';
    glideDir = Math.random() > 0.5 ? 1 : -1;
    glidePos = -glideDir * 4.4;
    glideSpeed = Math.min(9.5, 4.1 + floors * 0.28);

    const geo = new THREE.BoxGeometry(topW, SLAB_HEIGHT, topD);
    const mat = slabMaterials[floors % slabMaterials.length];
    activeSlab = new THREE.Mesh(geo, mat);
    activeSlab.position.set(
      glideAxis === 'x' ? glidePos : topX,
      floors * SLAB_HEIGHT + SLAB_HEIGHT / 2,
      glideAxis === 'z' ? glidePos : topZ,
    );
    towerGroup.add(activeSlab);
  };

  const spawnFallingSlice = (x: number, y: number, z: number, w: number, d: number, pushDir: number, axis: 'x' | 'z') => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, SLAB_HEIGHT, d), mats.goldBaroque);
    mesh.position.set(x, y, z);
    debrisGroup.add(mesh);
    fallingSlices.push({
      mesh,
      vel: new THREE.Vector3(
        axis === 'x' ? pushDir * 2.2 : 0,
        1.2,
        axis === 'z' ? pushDir * 2.2 : 0,
      ),
      rotVel: new THREE.Vector3(
        axis === 'z' ? pushDir * 3.5 : 0.6,
        0.8,
        axis === 'x' ? -pushDir * 3.5 : 0.6,
      ),
      life: 3.5,
    });
  };

  const renderHud = () => {
    if (gameOver) {
      hudEl.innerHTML = `
        <div class="mg-card baroque-frame">
          <div class="mg-eyebrow">🏗️ BURJ 201 CONSTRUCTION COMPLETE</div>
          <h2 class="gold-foil-text mg-title">${floors} SOLID-GOLD FLOORS • ${formatGoldCash(earnedCash)}</h2>
          <p class="mg-desc">Your hideous 24K tower remains standing in the palace courtyard! Tallest record: <strong>${ctx.getBestScore('stacker')} floors</strong></p>
          <div class="mg-actions">
            <button class="gold-btn gold-btn-primary" id="mg-replay">🏗️ BUILD HIGHER</button>
            <button class="gold-btn gold-btn-secondary" id="mg-exit">🚗 BACK TO PALACE CAR</button>
          </div>
        </div>
      `;
      hudEl.querySelector('#mg-replay')?.addEventListener('click', () => startRound());
      hudEl.querySelector('#mg-exit')?.addEventListener('click', () => ctx.exitMinigame());
      return;
    }

    hudEl.innerHTML = `
      <div class="mg-topbar baroque-frame">
        <div class="mg-stat"><span>FLOORS</span><strong class="gold-foil-text">${floors}</strong></div>
        <div class="mg-stat"><span>VALUE</span><strong>${formatGoldCash(earnedCash)}</strong></div>
        <div class="mg-stat"><span>PERFECT STREAK</span><strong>${perfectStreak}×</strong></div>
        <button class="gold-btn gold-btn-secondary mg-exit-mini" id="mg-exit-top">✕ DRIVE OUT (ESC)</button>
      </div>
      <div class="mg-hint-pill">CLICK or PRESS SPACE to drop each 24K solid-gold slab!</div>
    `;
    hudEl.querySelector('#mg-exit-top')?.addEventListener('click', () => ctx.exitMinigame());
  };

  const startRound = () => {
    clearTower();
    playing = true;
    gameOver = false;
    floors = 0;
    perfectStreak = 0;
    earnedCash = 0;
    topX = 0;
    topZ = 0;
    topW = BASE_SIZE;
    topD = BASE_SIZE;

    // Place golden base cornerstone
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(BASE_SIZE, SLAB_HEIGHT, BASE_SIZE),
      mats.goldMirror,
    );
    base.position.set(0, SLAB_HEIGHT / 2, 0);
    towerGroup.add(base);
    placedSlabs.push(base);
    floors = 1;

    spawnNextSlab();
    renderHud();
  };

  const finishRound = () => {
    playing = false;
    gameOver = true;
    ctx.recordBestScore('stacker', floors);
    if (earnedCash > 0) {
      ctx.addWealth(earnedCash);
      audio.playChampagnePop();
    }
    renderHud();
  };

  const dropSlab = () => {
    if (!playing || !activeSlab) return;

    const y = floors * SLAB_HEIGHT + SLAB_HEIGHT / 2;
    const isX = glideAxis === 'x';
    const currentCenter = isX ? activeSlab.position.x : activeSlab.position.z;
    const prevCenter = isX ? topX : topZ;
    const currentSize = isX ? topW : topD;

    const delta = currentCenter - prevCenter;
    const absDelta = Math.abs(delta);

    // Missed completely!
    if (absDelta >= currentSize) {
      spawnFallingSlice(
        activeSlab.position.x,
        y,
        activeSlab.position.z,
        topW,
        topD,
        Math.sign(delta) || 1,
        glideAxis,
      );
      towerGroup.remove(activeSlab);
      activeSlab = null;
      audio.playBadHit();
      ctx.showToast(`💥 BULLION COLLAPSE AT ${floors} FLOORS!`);
      finishRound();
      return;
    }

    // Check PERFECT drop tolerance!
    const PERFECT_TOL = 0.19;
    let isPerfect = false;

    if (absDelta <= PERFECT_TOL) {
      isPerfect = true;
      perfectStreak++;
      activeSlab.position.set(topX, y, topZ);
      placedSlabs.push(activeSlab);
      activeSlab = null;

      const worldTop = new THREE.Vector3(topX, y + 1.1, topZ - 0.8).applyMatrix4(root.matrixWorld);
      ctx.triggerGoldBurst(worldTop);
      ctx.showToast(`✦ 24K PERFECT DROP! (${perfectStreak}× STREAK) ✦`);
    } else {
      perfectStreak = 0;
      const overlap = currentSize - absDelta;
      const cutSize = absDelta;
      const newCenter = prevCenter + delta / 2;
      const cutDir = Math.sign(delta);
      const cutCenter = newCenter + cutDir * (overlap / 2 + cutSize / 2);

      // Replace gliding slab with trimmed solid-gold slab
      towerGroup.remove(activeSlab);
      const newW = isX ? overlap : topW;
      const newD = isX ? topD : overlap;
      const kept = new THREE.Mesh(
        new THREE.BoxGeometry(newW, SLAB_HEIGHT, newD),
        slabMaterials[floors % slabMaterials.length],
      );
      kept.position.set(isX ? newCenter : topX, y, isX ? topZ : newCenter);
      towerGroup.add(kept);
      placedSlabs.push(kept);
      activeSlab = null;

      // Spawn falling overhang bullion slice!
      spawnFallingSlice(
        isX ? cutCenter : topX,
        y,
        isX ? topZ : cutCenter,
        isX ? cutSize : topW,
        isX ? topD : cutSize,
        cutDir,
        glideAxis,
      );

      if (isX) {
        topX = newCenter;
        topW = overlap;
      } else {
        topZ = newCenter;
        topD = overlap;
      }
    }

    floors++;
    const reward = (300 + floors * 75) * (isPerfect ? 2 : 1);
    earnedCash += reward;
    audio.playStackDrop(isPerfect, floors);

    if (floors === 5) ctx.showToast('🏗️ FLOOR 5: ALREADY TALLER THAN YOUR COMPETITORS’ EGO!');
    else if (floors === 10) ctx.showToast('☀️ FLOOR 10: VISIBLE FROM THREE TAX HAVENS!');
    else if (floors === 15) ctx.showToast('👑 FLOOR 15: BURJ KHALIFA IS SWEATING HABIBI!');

    spawnNextSlab();
    renderHud();
  };

  // Pre-build a gleaming 3-floor starter sculpture so the wing looks rich while driving past!
  for (let f = 0; f < 3; f++) {
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(BASE_SIZE - f * 0.25, SLAB_HEIGHT, BASE_SIZE - f * 0.25),
      slabMaterials[f % slabMaterials.length],
    );
    s.position.set(0, f * SLAB_HEIGHT + SLAB_HEIGHT / 2, 0);
    towerGroup.add(s);
    placedSlabs.push(s);
  }

  const enter = () => {
    hudEl.classList.remove('hidden');
    startRound();
  };

  const exit = () => {
    playing = false;
    gameOver = false;
    if (activeSlab) {
      towerGroup.remove(activeSlab);
      activeSlab = null;
    }
    hudEl.classList.add('hidden');
    hudEl.innerHTML = '';
  };

  const getCameraTarget = (outPos: THREE.Vector3, outLook: THREE.Vector3) => {
    const towerY = Math.max(2.0, floors * SLAB_HEIGHT + 0.8);
    const localCam = new THREE.Vector3(4.3, towerY + 3.1, 4.9);
    const localLook = new THREE.Vector3(0, towerY, -0.8);
    outPos.copy(localCam).applyMatrix4(root.matrixWorld);
    outLook.copy(localLook).applyMatrix4(root.matrixWorld);
  };

  const update = (dt: number, _elapsed: number, isActive: boolean) => {
    // Animate falling sliced bullion chunks
    for (let i = fallingSlices.length - 1; i >= 0; i--) {
      const f = fallingSlices[i];
      f.life -= dt;
      f.vel.y -= 15 * dt;
      f.mesh.position.addScaledVector(f.vel, dt);
      f.mesh.rotation.x += f.rotVel.x * dt;
      f.mesh.rotation.y += f.rotVel.y * dt;
      f.mesh.rotation.z += f.rotVel.z * dt;
      if (f.mesh.position.y < -0.7) {
        f.mesh.position.y = -0.7;
        f.vel.y = -f.vel.y * 0.35;
        f.vel.x *= 0.7;
        f.vel.z *= 0.7;
      }
      if (f.life <= 0) {
        debrisGroup.remove(f.mesh);
        fallingSlices.splice(i, 1);
      }
    }

    if (!isActive || !playing || !activeSlab) return;

    glidePos += glideDir * glideSpeed * dt;
    if (glidePos > 4.4) {
      glidePos = 4.4;
      glideDir = -1;
    } else if (glidePos < -4.4) {
      glidePos = -4.4;
      glideDir = 1;
    }

    if (glideAxis === 'x') activeSlab.position.x = glidePos;
    else activeSlab.position.z = glidePos;
  };

  return {
    id: 'stacker',
    group: root,
    enter,
    exit,
    update,
    getCameraTarget,
    onPointerDown: () => {
      if (playing) dropSlab();
    },
    onKeyDown: (code) => {
      if (code === 'Space') dropSlab();
    },
  };
}
