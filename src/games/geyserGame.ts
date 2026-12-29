import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';
import { LuxuryAudioEngine } from '../audio/luxuryAudio';
import { MinigameContext, MinigameController, WING_ZONES, formatGoldCash } from './types';

type DropKind = 'coin' | 'gem' | 'crown' | 'porcelain' | 'irs';

interface FallingLoot {
  mesh: THREE.Object3D;
  kind: DropKind;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  active: boolean;
}

function createBadTexture(label: string, bg: string, border: string, text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 244, 148);
  ctx.fillStyle = text;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 80);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGeyserMinigame(
  mats: LuxuryMaterials,
  audio: LuxuryAudioEngine,
  ctx: MinigameContext,
  hudEl: HTMLElement,
): MinigameController {
  const zone = WING_ZONES.find((z) => z.id === 'geyser')!;
  const root = new THREE.Group();
  root.position.copy(zone.position);
  // Orient pavilion so local +Z faces toward the palace center
  root.rotation.y = Math.atan2(-zone.position.x, -zone.position.z);

  // =========================================================================
  // 1. PHYSICAL 3D ARENA PROPS INSIDE THE NORTH-WEST PAVILION
  // =========================================================================
  // Mini hyper-flush golden toilet shrine at the back of the stage (z = -3.8)
  const shrineToilet = new THREE.Group();
  shrineToilet.position.set(0, 0.25, -3.8);
  root.add(shrineToilet);

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.85, 0.55, 24), mats.crimsonVelvet);
  dais.position.y = 0.28;
  shrineToilet.add(dais);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.42, 1.15, 24), mats.goldMirror);
  bowl.position.y = 1.1;
  shrineToilet.add(bowl);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.12, 14, 32), mats.goldMirror);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.68;
  shrineToilet.add(rim);

  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 0.55), mats.goldBaroque);
  tank.position.set(0, 2.0, -0.78);
  shrineToilet.add(tank);

  // Glowing golden geyser spout light inside bowl
  const geyserGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.25, 2.8, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffe27a,
      transparent: true,
      opacity: 0.22,
    }),
  );
  geyserGlow.position.y = 2.9;
  shrineToilet.add(geyserGlow);

  // Gilded catch rail at z = +1.8
  const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 0.28), mats.goldBaroque);
  rail.position.set(0, 0.32, 1.8);
  root.add(rail);

  // THE PLAYER'S GIANT JEWELED 24K VELVET CHALICE!
  const chalice = new THREE.Group();
  chalice.position.set(0, 0.36, 1.8);
  root.add(chalice);

  const chFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 0.28, 24), mats.goldMirror);
  chFoot.position.y = 0.14;
  chalice.add(chFoot);

  const chStem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.55, 16), mats.goldBaroque);
  chStem.position.y = 0.52;
  chalice.add(chStem);

  const chCup = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 0.52, 0.92, 28, 1, true),
    mats.goldMirror,
  );
  chCup.material = mats.goldMirror.clone();
  chCup.material.side = THREE.DoubleSide;
  chCup.position.y = 1.2;
  chalice.add(chCup);

  const chRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.085, 14, 36), mats.goldMirror);
  chRim.rotation.x = Math.PI / 2;
  chRim.position.y = 1.66;
  chalice.add(chRim);

  const chInner = new THREE.Mesh(new THREE.CircleGeometry(1.02, 24), mats.crimsonVelvet);
  chInner.rotation.x = -Math.PI / 2;
  chInner.position.y = 1.46;
  chalice.add(chInner);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), mats.rubyGem);
    gem.position.set(Math.cos(a) * 0.98, 1.32, Math.sin(a) * 0.98);
    chalice.add(gem);
  }

  // =========================================================================
  // 2. LOOT POOL & GAMEPLAY STATE
  // =========================================================================
  const lootGroup = new THREE.Group();
  root.add(lootGroup);

  const porcelainMat = new THREE.MeshStandardMaterial({
    map: createBadTexture('PEASANT', '#d8d8dc', '#888890', '#333338'),
    roughness: 0.9,
    metalness: 0,
  });
  const irsMat = new THREE.MeshStandardMaterial({
    map: createBadTexture('IRS AUDIT', '#8f0b18', '#ff4d5a', '#ffffff'),
    emissive: new THREE.Color(0x450008),
    roughness: 0.4,
  });

  const activeLoot: FallingLoot[] = [];
  let chaliceX = 0;
  let targetChaliceX = 0;
  let moveLeft = false;
  let moveRight = false;

  let playing = false;
  let gameOver = false;
  let score = 0;
  let combo = 0;
  let hearts = 3;
  let timeLeft = 40;
  let spawnCooldown = 0;
  let chaliceBounce = 0;

  const clearLoot = () => {
    for (const item of activeLoot) {
      lootGroup.remove(item.mesh);
    }
    activeLoot.length = 0;
  };

  const spawnDrop = () => {
    const r = Math.random();
    let kind: DropKind = 'coin';
    if (r < 0.44) kind = 'coin';
    else if (r < 0.65) kind = 'gem';
    else if (r < 0.74) kind = 'crown';
    else if (r < 0.88) kind = 'porcelain';
    else kind = 'irs';

    let mesh: THREE.Object3D;
    if (kind === 'coin') {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 18), mats.coinGold);
      m.rotation.x = Math.PI / 2;
      mesh = m;
    } else if (kind === 'gem') {
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mats.diamondCrystal);
    } else if (kind === 'crown') {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 10, 20), mats.goldMirror);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      const top = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mats.rubyGem);
      top.position.y = 0.24;
      g.add(top);
      mesh = g;
    } else if (kind === 'porcelain') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.55), porcelainMat);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.16), irsMat);
    }

    // Launch from the hyper-flush toilet bowl (0, 2.2, -3.8) arcing cleanly to z = +1.8!
    const landingX = (Math.random() - 0.5) * 9.2;
    const flightTime = 1.35 + Math.random() * 0.45;
    const gravity = 11.5;
    const dz = 1.8 - -3.8; // 5.6
    const vz = dz / flightTime;
    const vx = landingX / flightTime;
    const vy = (1.6 - 2.2 + 0.5 * gravity * flightTime * flightTime) / flightTime;

    mesh.position.set(0, 2.2, -3.8);
    lootGroup.add(mesh);

    activeLoot.push({
      mesh,
      kind,
      vel: new THREE.Vector3(vx, vy, vz),
      rotVel: new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 5,
      ),
      active: true,
    });
  };

  const renderHud = () => {
    const heartsStr = '💛'.repeat(Math.max(0, hearts)) + '🖤'.repeat(Math.max(0, 3 - hearts));
    if (gameOver) {
      hudEl.innerHTML = `
        <div class="mg-card baroque-frame">
          <div class="mg-eyebrow">🚽 ROYAL THRONE GEYSER COMPLETE</div>
          <h2 class="gold-foil-text mg-title">FLUSH FORTUNE: ${formatGoldCash(score)}</h2>
          <p class="mg-desc">Added directly to your 201 Empire Vault! Best haul: <strong>${formatGoldCash(ctx.getBestScore('geyser'))}</strong></p>
          <div class="mg-actions">
            <button class="gold-btn gold-btn-primary" id="mg-replay">🚽 FLUSH AGAIN</button>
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
        <div class="mg-stat"><span>SCORE</span><strong class="gold-foil-text">${formatGoldCash(score)}</strong></div>
        <div class="mg-stat"><span>COMBO</span><strong>${Math.max(1, combo)}×</strong></div>
        <div class="mg-stat"><span>LIVES</span><strong>${heartsStr}</strong></div>
        <div class="mg-stat"><span>TIME</span><strong>${Math.ceil(timeLeft)}s</strong></div>
        <button class="gold-btn gold-btn-secondary mg-exit-mini" id="mg-exit-top">✕ DRIVE OUT (ESC)</button>
      </div>
      <div class="mg-hint-pill">Move Mouse or A / D to catch 🪙💎👑 • Dodge PEASANT PORCELAIN &amp; IRS AUDITS!</div>
    `;
    hudEl.querySelector('#mg-exit-top')?.addEventListener('click', () => ctx.exitMinigame());
  };

  const startRound = () => {
    clearLoot();
    playing = true;
    gameOver = false;
    score = 0;
    combo = 0;
    hearts = 3;
    timeLeft = 40;
    spawnCooldown = 0.25;
    chaliceX = 0;
    targetChaliceX = 0;
    audio.playToiletFlush();
    renderHud();
  };

  const finishRound = () => {
    playing = false;
    gameOver = true;
    ctx.recordBestScore('geyser', score);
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
    moveLeft = false;
    moveRight = false;
    clearLoot();
    hudEl.classList.add('hidden');
    hudEl.innerHTML = '';
  };

  const getCameraTarget = (outPos: THREE.Vector3, outLook: THREE.Vector3) => {
    const localCam = new THREE.Vector3(0, 4.9, 9.8);
    const localLook = new THREE.Vector3(0, 2.2, -1.5);
    outPos.copy(localCam).applyMatrix4(root.matrixWorld);
    outLook.copy(localLook).applyMatrix4(root.matrixWorld);
  };

  const update = (dt: number, elapsed: number, isActive: boolean) => {
    geyserGlow.scale.y = isActive ? 1.2 + Math.sin(elapsed * 14) * 0.25 : 0.65 + Math.sin(elapsed * 4) * 0.1;

    if (!isActive) {
      chalice.position.x = Math.sin(elapsed * 0.9) * 2.2;
      chalice.rotation.y = elapsed * 0.7;
      return;
    }

    if (!playing) return;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      finishRound();
      return;
    }

    // Keyboard & mouse chalice steering
    if (moveLeft) targetChaliceX -= 13.5 * dt;
    if (moveRight) targetChaliceX += 13.5 * dt;
    targetChaliceX = Math.max(-4.8, Math.min(4.8, targetChaliceX));
    chaliceX += (targetChaliceX - chaliceX) * Math.min(1, dt * 15);
    chalice.position.x = chaliceX;
    chalice.rotation.z = (chaliceX - targetChaliceX) * 0.08;

    chaliceBounce = Math.max(0, chaliceBounce - dt * 5);
    chalice.scale.setScalar(1 + chaliceBounce * 0.14);

    // Spawn cadence ramps up over the 40s blitz!
    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      spawnDrop();
      const progress = 1 - timeLeft / 40;
      spawnCooldown = Math.max(0.28, 0.78 - progress * 0.45);
    }

    const gravity = 11.5;
    let hudDirty = false;

    for (let i = activeLoot.length - 1; i >= 0; i--) {
      const item = activeLoot[i];
      item.vel.y -= gravity * dt;
      item.mesh.position.addScaledVector(item.vel, dt);
      item.mesh.rotation.x += item.rotVel.x * dt;
      item.mesh.rotation.y += item.rotVel.y * dt;
      item.mesh.rotation.z += item.rotVel.z * dt;

      // Check catch against chalice lip (z near 1.8, y near 1.6..2.3)
      const dx = Math.abs(item.mesh.position.x - chaliceX);
      const dz = Math.abs(item.mesh.position.z - 1.8);
      const y = item.mesh.position.y;

      if (dz < 1.15 && dx < 1.38 && y >= 1.0 && y <= 2.35 && item.vel.y < 0) {
        lootGroup.remove(item.mesh);
        activeLoot.splice(i, 1);
        hudDirty = true;

        if (item.kind === 'porcelain' || item.kind === 'irs') {
          hearts--;
          combo = 0;
          audio.playBadHit();
          ctx.showToast(
            item.kind === 'irs'
              ? '📩 HIT BY IRS AUDIT! COMBO RESET!'
              : '🚽 EWW! PEASANT PORCELAIN TOUCHED YOUR CHALICE!',
          );
          if (hearts <= 0) {
            finishRound();
            return;
          }
        } else {
          combo = Math.min(10, combo + 1);
          chaliceBounce = 1.0;
          const baseVal = item.kind === 'crown' ? 800 : item.kind === 'gem' ? 400 : 150;
          const gained = baseVal * Math.max(1, Math.min(5, Math.ceil(combo / 2)));
          score += gained;
          if (item.kind === 'crown' && hearts < 3) hearts++;
          audio.playPickupChime(combo);
        }
        continue;
      }

      if (y < 0.2 || item.mesh.position.z > 5.5) {
        lootGroup.remove(item.mesh);
        activeLoot.splice(i, 1);
      }
    }

    if (hudDirty || Math.floor(elapsed * 4) !== Math.floor((elapsed - dt) * 4)) {
      renderHud();
    }
  };

  return {
    id: 'geyser',
    group: root,
    enter,
    exit,
    update,
    getCameraTarget,
    onPointerMove: (ndc) => {
      if (!playing) return;
      targetChaliceX = ndc.x * 5.2;
    },
    onKeyDown: (code) => {
      if (code === 'KeyA' || code === 'ArrowLeft') moveLeft = true;
      if (code === 'KeyD' || code === 'ArrowRight') moveRight = true;
    },
    onKeyUp: (code) => {
      if (code === 'KeyA' || code === 'ArrowLeft') moveLeft = false;
      if (code === 'KeyD' || code === 'ArrowRight') moveRight = false;
    },
  };
}
