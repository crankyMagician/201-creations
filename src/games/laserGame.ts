import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';
import { LuxuryAudioEngine } from '../audio/luxuryAudio';
import { MinigameContext, MinigameController, WING_ZONES, formatGoldCash } from './types';

interface GalleryTarget {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  vel: THREE.Vector3;
  points: number;
  zapped: boolean;
  zapTimer: number;
  bobPhase: number;
}

function makeTargetTexture(title: string, sub: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 176);

  ctx.fillStyle = fg;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 76);

  ctx.font = '20px sans-serif';
  ctx.fillText(sub, 128, 126);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLaserMinigame(
  mats: LuxuryMaterials,
  audio: LuxuryAudioEngine,
  ctx: MinigameContext,
  hudEl: HTMLElement,
): MinigameController {
  const zone = WING_ZONES.find((z) => z.id === 'laser')!;
  const root = new THREE.Group();
  root.position.copy(zone.position);
  root.rotation.y = Math.atan2(-zone.position.x, -zone.position.z);

  // =========================================================================
  // 1. PHYSICAL 3D SHOOTING GALLERY STAGE & 24K MIDAS LASER TURRET
  // =========================================================================
  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(11.2, 5.4, 0.35), mats.crimsonVelvet);
  backdrop.position.set(0, 3.0, -4.4);
  root.add(backdrop);

  const backdropFrame = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.8, 0.24), mats.goldBaroque);
  backdropFrame.position.set(0, 3.0, -4.5);
  root.add(backdropFrame);

  // Ornate 24K Gold Midas Turret on a pedestal at z = +2.8
  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.05, 1.15, 20), mats.blackMarble);
  turretBase.position.set(0, 0.65, 2.8);
  root.add(turretBase);

  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.45, 2.8);
  root.add(turretPivot);

  const turretOrb = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 20), mats.goldMirror);
  turretPivot.add(turretOrb);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.65, 16), mats.goldMirror);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = -0.82;
  turretPivot.add(barrel);

  const barrelDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mats.diamondCrystal);
  barrelDiamond.position.z = -1.72;
  turretPivot.add(barrelDiamond);

  // Visible 3D Midas Laser Beam mesh
  const beamMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffe985).multiplyScalar(3.5),
    transparent: true,
    opacity: 0,
  });
  const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1, 10), beamMat);
  root.add(laserBeam);
  let beamTimer = 0;

  // =========================================================================
  // 2. TARGETS & GAME STATE
  // =========================================================================
  const targetsGroup = new THREE.Group();
  root.add(targetsGroup);

  const matMinimalist = new THREE.MeshStandardMaterial({
    map: makeTargetTexture('SWISS UI', 'Boring Whitespace', '#f5f5f5', '#222222'),
    roughness: 0.9,
  });
  const matCeramic = new THREE.MeshStandardMaterial({
    map: makeTargetTexture('IKEA TOILET', '$79 Peasant Bowl', '#dfe5ea', '#2a3640'),
    roughness: 0.75,
  });
  const matEconomy = new THREE.MeshStandardMaterial({
    map: makeTargetTexture('COACH SEAT', 'Middle Row 34B', '#c9d6e2', '#1a2d40'),
    roughness: 0.8,
  });
  const matAudit = new THREE.MeshStandardMaterial({
    map: makeTargetTexture('TAX AUDIT', 'PAY 38% NOW!', '#9e0b1a', '#fff0c2'),
    emissive: new THREE.Color(0x3a0006),
    roughness: 0.45,
  });

  const targets: GalleryTarget[] = [];
  const raycaster = new THREE.Raycaster();

  let playing = false;
  let gameOver = false;
  let score = 0;
  let zappedCount = 0;
  let streak = 0;
  let timeLeft = 35;
  let spawnTimer = 0;

  const clearTargets = () => {
    for (const t of targets) targetsGroup.remove(t.group);
    targets.length = 0;
  };

  const spawnTarget = () => {
    const r = Math.random();
    const g = new THREE.Group();
    let hitMesh: THREE.Mesh;
    let points = 300;
    let speedMul = 1;

    if (r < 0.3) {
      hitMesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 0.22), matMinimalist);
      points = 300;
    } else if (r < 0.58) {
      hitMesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 0.65), matCeramic);
      points = 450;
      speedMul = 1.15;
    } else if (r < 0.8) {
      hitMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.25, 0.32), matEconomy);
      points = 550;
      speedMul = 1.25;
    } else {
      hitMesh = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.08, 0.22), matAudit);
      points = 800;
      speedMul = 1.5;
    }

    g.add(hitMesh);

    const fromLeft = Math.random() > 0.5;
    const x = fromLeft ? -5.6 : 5.6;
    const y = 1.5 + Math.random() * 3.1;
    const z = -3.2 + Math.random() * 2.2;
    g.position.set(x, y, z);

    targetsGroup.add(g);
    targets.push({
      group: g,
      hitMesh,
      vel: new THREE.Vector3((fromLeft ? 1 : -1) * (2.6 + Math.random() * 2.4) * speedMul, 0, 0),
      points,
      zapped: false,
      zapTimer: 0,
      bobPhase: Math.random() * Math.PI * 2,
    });
  };

  const fireBeam = (worldEnd: THREE.Vector3) => {
    const localStart = new THREE.Vector3(0, 1.45, 2.2);
    const localEnd = worldEnd.clone();
    root.worldToLocal(localEnd);

    const dir = new THREE.Vector3().subVectors(localEnd, localStart);
    const len = dir.length();
    laserBeam.scale.set(1, len, 1);
    laserBeam.position.copy(localStart).addScaledVector(dir, 0.5);
    laserBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    beamTimer = 0.16;
  };

  const renderHud = () => {
    if (gameOver) {
      hudEl.innerHTML = `
        <div class="mg-card baroque-frame">
          <div class="mg-eyebrow">🔫 MIDAS LASER GALLERY COMPLETE</div>
          <h2 class="gold-foil-text mg-title">GILDED BOUNTY: ${formatGoldCash(score)}</h2>
          <p class="mg-desc">You gold-plated <strong>${zappedCount}</strong> low-class eyesores! Best haul: <strong>${formatGoldCash(ctx.getBestScore('laser'))}</strong></p>
          <div class="mg-actions">
            <button class="gold-btn gold-btn-primary" id="mg-replay">🔫 ZAP MORE PEASANTS</button>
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
        <div class="mg-stat"><span>BOUNTY</span><strong class="gold-foil-text">${formatGoldCash(score)}</strong></div>
        <div class="mg-stat"><span>GILDED</span><strong>${zappedCount}</strong></div>
        <div class="mg-stat"><span>STREAK</span><strong>${streak}×</strong></div>
        <div class="mg-stat"><span>TIME</span><strong>${Math.ceil(timeLeft)}s</strong></div>
        <button class="gold-btn gold-btn-secondary mg-exit-mini" id="mg-exit-top">✕ DRIVE OUT (ESC)</button>
      </div>
      <div class="mg-hint-pill">CLICK minimalist websites, ceramic toilets &amp; tax audits to turn them into SOLID 24K GOLD!</div>
    `;
    hudEl.querySelector('#mg-exit-top')?.addEventListener('click', () => ctx.exitMinigame());
  };

  const startRound = () => {
    clearTargets();
    playing = true;
    gameOver = false;
    score = 0;
    zappedCount = 0;
    streak = 0;
    timeLeft = 35;
    spawnTimer = 0.15;
    // Immediately spawn 3 juicy targets so action starts instantly!
    for (let i = 0; i < 3; i++) spawnTarget();
    renderHud();
  };

  const finishRound = () => {
    playing = false;
    gameOver = true;
    ctx.recordBestScore('laser', score);
    if (score > 0) {
      ctx.addWealth(score);
      audio.playChampagnePop();
    }
    renderHud();
  };

  const enter = () => {
    hudEl.classList.remove('hidden');
    startRound();
  };

  const exit = () => {
    playing = false;
    gameOver = false;
    clearTargets();
    beamMat.opacity = 0;
    hudEl.classList.add('hidden');
    hudEl.innerHTML = '';
  };

  const getCameraTarget = (outPos: THREE.Vector3, outLook: THREE.Vector3) => {
    const localCam = new THREE.Vector3(0, 3.6, 8.8);
    const localLook = new THREE.Vector3(0, 2.8, -3.5);
    outPos.copy(localCam).applyMatrix4(root.matrixWorld);
    outLook.copy(localLook).applyMatrix4(root.matrixWorld);
  };

  const update = (dt: number, elapsed: number, isActive: boolean) => {
    if (beamTimer > 0) {
      beamTimer -= dt;
      beamMat.opacity = Math.max(0, beamTimer / 0.16);
    }

    if (!isActive) {
      turretPivot.rotation.y = Math.sin(elapsed * 0.8) * 0.55;
      return;
    }

    if (!playing) return;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      finishRound();
      return;
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0 && targets.length < 7) {
      spawnTarget();
      spawnTimer = Math.max(0.42, 0.95 - (1 - timeLeft / 35) * 0.45);
    }

    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      if (t.zapped) {
        t.zapTimer -= dt;
        t.group.rotation.y += dt * 16;
        t.group.scale.setScalar(1 + (0.28 - t.zapTimer) * 1.4);
        if (t.zapTimer <= 0) {
          targetsGroup.remove(t.group);
          targets.splice(i, 1);
        }
        continue;
      }

      t.group.position.addScaledVector(t.vel, dt);
      t.group.position.y += Math.sin(elapsed * 3.5 + t.bobPhase) * dt * 0.8;
      t.group.rotation.y = Math.sin(elapsed * 2 + t.bobPhase) * 0.25;

      if (Math.abs(t.group.position.x) > 6.8) {
        targetsGroup.remove(t.group);
        targets.splice(i, 1);
      }
    }

    if (Math.floor(elapsed * 4) !== Math.floor((elapsed - dt) * 4)) {
      renderHud();
    }
  };

  return {
    id: 'laser',
    group: root,
    enter,
    exit,
    update,
    getCameraTarget,
    onPointerMove: (ndc) => {
      if (!playing) return;
      turretPivot.rotation.y = -ndc.x * 0.85;
      turretPivot.rotation.x = ndc.y * 0.45;
    },
    onPointerDown: (ndc) => {
      if (!playing) return;
      raycaster.setFromCamera(ndc, ctx.camera);
      const hitMeshes = targets.filter((t) => !t.zapped).map((t) => t.hitMesh);
      const hits = raycaster.intersectObjects(hitMeshes, false);

      if (hits.length > 0) {
        const hit = hits[0];
        const target = targets.find((t) => t.hitMesh === hit.object);
        if (target && !target.zapped) {
          target.zapped = true;
          target.zapTimer = 0.28;
          // INSTANT MIDAS TRANSMUTATION INTO SOLID 24K GOLD!!
          target.hitMesh.material = mats.goldMirror;
          fireBeam(hit.point);
          audio.playLaserZap();

          streak++;
          zappedCount++;
          const bonus = target.points * (1 + Math.min(4, Math.floor(streak / 3)) * 0.5);
          score += Math.round(bonus);
          ctx.triggerGoldBurst(hit.point);
          renderHud();
        }
      } else {
        // Missed shot still fires a beam into the back wall and resets streak
        const backHits = raycaster.intersectObject(backdrop, false);
        if (backHits.length > 0) {
          fireBeam(backHits[0].point);
        }
        streak = 0;
        audio.playLaserZap();
        renderHud();
      }
    },
  };
}
