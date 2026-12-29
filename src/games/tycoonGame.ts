import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';
import { LuxuryAudioEngine } from '../audio/luxuryAudio';
import {
  EmpireSave,
  MinigameContext,
  MinigameController,
  WING_ZONES,
  formatGoldCash,
} from './types';

interface UpgradeDef {
  id: string;
  name: string;
  icon: string;
  baseCost: number;
  cps: number;
  clickBonus: number;
  desc: string;
}

const UPGRADES: UpgradeDef[] = [
  {
    id: 'bidet',
    name: '24K Gold-Leaf Bidet',
    icon: '🧻',
    baseCost: 1000,
    cps: 120,
    clickBonus: 150,
    desc: 'Physically spawns a solid-gold bidet spraying sparkling Fiji mist.',
  },
  {
    id: 'butlers',
    name: 'Gold Pet Cheetahs & Butlers',
    icon: '🐆',
    baseCost: 4500,
    cps: 480,
    clickBonus: 450,
    desc: 'Deploys gilded tuxedo butlers & sunglasses-wearing guard cheetahs.',
  },
  {
    id: 'chandelier',
    name: '24K Shawarma & Chandelier',
    icon: '💎',
    baseCost: 15000,
    cps: 1800,
    clickBonus: 1200,
    desc: 'Lowers an absurd crystal chandelier & gold-leaf shawarma spire.',
  },
  {
    id: 'heli',
    name: 'Gold-Plated Palace Chopper',
    icon: '🚁',
    baseCost: 50000,
    cps: 6500,
    clickBonus: 4000,
    desc: 'Spawns a spinning 24K helicopter to fetch espresso from Monaco.',
  },
  {
    id: 'reactor',
    name: '28K Forbidden Gold Reactor',
    icon: '☀️',
    baseCost: 180000,
    cps: 28000,
    clickBonus: 15000,
    desc: 'Spawns a gyroscopic 28-karat bullion reactor outlawed by central banks.',
  },
];

export function createTycoonMinigame(
  mats: LuxuryMaterials,
  audio: LuxuryAudioEngine,
  ctx: MinigameContext,
  save: EmpireSave,
  onSaveChange: () => void,
  hudEl: HTMLElement,
): MinigameController {
  const zone = WING_ZONES.find((z) => z.id === 'tycoon')!;
  const root = new THREE.Group();
  root.position.copy(zone.position);
  root.rotation.y = Math.atan2(-zone.position.x, -zone.position.z);

  // =========================================================================
  // 1. MASTER CLICKABLE 24K VAULT THRONE
  // =========================================================================
  const masterThrone = new THREE.Group();
  masterThrone.position.set(0, 0.25, -0.5);
  root.add(masterThrone);

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.48, 32), mats.blackMarble);
  dais.position.y = 0.24;
  masterThrone.add(dais);

  const daisRim = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.08, 12, 40), mats.goldMirror);
  daisRim.rotation.x = Math.PI / 2;
  daisRim.position.y = 0.48;
  masterThrone.add(daisRim);

  const throneSculpt = new THREE.Group();
  throneSculpt.position.y = 0.5;
  masterThrone.add(throneSculpt);

  const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.52, 1.35, 28), mats.goldMirror);
  tBowl.position.set(0, 0.72, 0.25);
  throneSculpt.add(tBowl);

  const tSeat = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.14, 14, 36), mats.goldMirror);
  tSeat.rotation.x = Math.PI / 2;
  tSeat.position.set(0, 1.4, 0.25);
  throneSculpt.add(tSeat);

  const tTank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.55, 0.65), mats.goldBaroque);
  tTank.position.set(0, 1.9, -0.78);
  throneSculpt.add(tTank);

  const tCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mats.rubyGem);
  tCrown.position.set(0, 3.05, -0.78);
  throneSculpt.add(tCrown);

  const clickTargets: THREE.Object3D[] = [tBowl, tSeat, tTank, tCrown];

  // =========================================================================
  // 2. PERMANENT PHYSICAL 3D UPGRADE PROPS (HIDDEN UNTIL PURCHASED!)
  // =========================================================================
  // Upgrade 1: 24K Gold-Leaf Bidet
  const propBidet = new THREE.Group();
  propBidet.position.set(-2.9, 0.25, 0.2);
  const bidetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.36, 0.85, 20), mats.goldMirror);
  bidetBase.position.y = 0.45;
  propBidet.add(bidetBase);
  const bidetFaucet = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 10, 20, Math.PI), mats.goldMirror);
  bidetFaucet.position.set(0, 0.95, -0.35);
  propBidet.add(bidetFaucet);
  const bidetSparkle = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.diamondCrystal);
  bidetSparkle.position.set(0, 1.25, 0);
  propBidet.add(bidetSparkle);
  root.add(propBidet);

  // Upgrade 2: Auto-Flushing Gold Butlers (2 gilded tuxedo statues!)
  const propButlers = new THREE.Group();
  for (const bx of [-3.6, 3.6]) {
    const butler = new THREE.Group();
    butler.position.set(bx, 0.25, -2.4);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.7, 16), mats.goldBaroque);
    body.position.y = 0.85;
    butler.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), mats.goldMirror);
    head.position.y = 1.92;
    butler.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 16), mats.blackMarble);
    hat.position.y = 2.32;
    butler.add(hat);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.48, 0.06, 20), mats.goldMirror);
    tray.position.set(bx < 0 ? 0.55 : -0.55, 1.28, 0.45);
    butler.add(tray);
    propButlers.add(butler);
  }
  root.add(propButlers);

  // Upgrade 3: Vault Crystal Chandelier
  const propChandelier = new THREE.Group();
  propChandelier.position.set(0, 6.4, -0.5);
  const chHoop = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.09, 12, 36), mats.goldMirror);
  chHoop.rotation.x = Math.PI / 2;
  propChandelier.add(chHoop);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mats.diamondCrystal);
    drop.scale.set(0.65, 2.2, 0.65);
    drop.position.set(Math.cos(a) * 2.2, -0.45, Math.sin(a) * 2.2);
    propChandelier.add(drop);
  }
  const chLight = new THREE.PointLight(0xffe590, 9, 18, 1.5);
  propChandelier.add(chLight);
  root.add(propChandelier);

  // Upgrade 4: Spinning 24K Solid-Gold Helicopter!
  const propHeli = new THREE.Group();
  propHeli.position.set(3.2, 4.8, -3.2);
  const heliBody = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), mats.goldMirror);
  heliBody.scale.set(0.9, 0.72, 1.55);
  propHeli.add(heliBody);
  const heliTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 2.1), mats.goldBaroque);
  heliTail.position.set(0, 0.12, -1.7);
  propHeli.add(heliTail);
  const heliRotor = new THREE.Group();
  heliRotor.position.y = 0.85;
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 0.22), mats.goldMirror);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 3.8), mats.goldMirror);
  heliRotor.add(blade1, blade2);
  propHeli.add(heliRotor);
  root.add(propHeli);

  // Upgrade 5: 28K Impossible Gold Reactor Core
  const propReactor = new THREE.Group();
  propReactor.position.set(0, 4.6, -4.4);
  const coreDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), mats.diamondCrystal);
  propReactor.add(coreDiamond);
  const gyro1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.09, 14, 42), mats.goldMirror);
  const gyro2 = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.08, 14, 42), mats.rubyGem);
  propReactor.add(gyro1, gyro2);
  root.add(propReactor);

  const sync3DProps = () => {
    propBidet.visible = (save.tycoonLevels.bidet ?? 0) > 0;
    propButlers.visible = (save.tycoonLevels.butlers ?? 0) > 0;
    propChandelier.visible = (save.tycoonLevels.chandelier ?? 0) > 0;
    propHeli.visible = (save.tycoonLevels.heli ?? 0) > 0;
    propReactor.visible = (save.tycoonLevels.reactor ?? 0) > 0;
  };
  sync3DProps();

  // =========================================================================
  // 3. TYCOON ECONOMY & CLICK HANDLERS
  // =========================================================================
  const getLevel = (id: string) => save.tycoonLevels[id] ?? 0;
  const getCost = (u: UpgradeDef) => Math.round(u.baseCost * Math.pow(1.65, getLevel(u.id)));

  const getCps = () =>
    UPGRADES.reduce((acc, u) => acc + getLevel(u.id) * u.cps, 0);

  const getClickPower = () =>
    250 + UPGRADES.reduce((acc, u) => acc + getLevel(u.id) * u.clickBonus, 0);

  let throneBounce = 0;
  let passiveAccum = 0;
  const raycaster = new THREE.Raycaster();

  const doThroneClick = () => {
    const gain = getClickPower();
    ctx.addWealth(gain);
    ctx.recordBestScore('tycoon', Math.floor(ctx.getWealth()));
    throneBounce = 1.0;
    audio.playPickupChime(3);
    const burstPos = new THREE.Vector3(0, 2.2, -0.5).applyMatrix4(root.matrixWorld);
    ctx.triggerGoldBurst(burstPos);
    renderHud();
  };

  const buyUpgrade = (u: UpgradeDef) => {
    const cost = getCost(u);
    if (!ctx.spendWealth(cost)) {
      audio.playBadHit();
      ctx.showToast(`💰 NEED ${formatGoldCash(cost)} FOR ${u.name.toUpperCase()}!`);
      return;
    }
    save.tycoonLevels[u.id] = getLevel(u.id) + 1;
    onSaveChange();
    sync3DProps();
    audio.playChampagnePop();
    ctx.showToast(`👑 DEPLOYED ${u.name.toUpperCase()} (LVL ${getLevel(u.id)}) INTO YOUR PALACE!`);
    renderHud();
  };

  const renderHud = () => {
    const wealth = ctx.getWealth();
    const cps = getCps();
    const clickPow = getClickPower();

    const rows = UPGRADES.map((u) => {
      const lvl = getLevel(u.id);
      const cost = getCost(u);
      const canAfford = wealth >= cost;
      return `
        <button class="tycoon-upgrade ${canAfford ? 'affordable' : 'locked'}" data-uid="${u.id}">
          <div class="tu-left">
            <span class="tu-icon">${u.icon}</span>
            <div>
              <div class="tu-name">${u.name} <span class="tu-lvl">LVL ${lvl}</span></div>
              <div class="tu-meta">+${formatGoldCash(u.cps)}/s • +${formatGoldCash(u.clickBonus)}/click</div>
            </div>
          </div>
          <div class="tu-cost">${formatGoldCash(cost)}</div>
        </button>
      `;
    }).join('');

    hudEl.innerHTML = `
      <div class="mg-topbar baroque-frame">
        <div class="mg-stat"><span>VAULT FORTUNE</span><strong class="gold-foil-text">${formatGoldCash(wealth)}</strong></div>
        <div class="mg-stat"><span>PASSIVE INCOME</span><strong>+${formatGoldCash(cps)}/s</strong></div>
        <div class="mg-stat"><span>FLUSH POWER</span><strong>+${formatGoldCash(clickPow)}</strong></div>
        <button class="gold-btn gold-btn-secondary mg-exit-mini" id="mg-exit-top">✕ DRIVE OUT (ESC)</button>
      </div>

      <div class="tycoon-panel baroque-frame">
        <div class="mg-eyebrow">👑 PERMANENT 3D PALACE UPGRADES</div>
        <div class="tycoon-list">${rows}</div>
        <button class="gold-btn gold-btn-primary full-btn" id="btn-tycoon-flush">
          🚽 FLUSH &amp; MINT (+${formatGoldCash(clickPow)}) [SPACE]
        </button>
      </div>
    `;

    hudEl.querySelector('#mg-exit-top')?.addEventListener('click', () => ctx.exitMinigame());
    hudEl.querySelector('#btn-tycoon-flush')?.addEventListener('click', () => doThroneClick());
    hudEl.querySelectorAll('.tycoon-upgrade').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-uid');
        const u = UPGRADES.find((item) => item.id === uid);
        if (u) buyUpgrade(u);
      });
    });
  };

  const enter = () => {
    hudEl.classList.remove('hidden');
    sync3DProps();
    renderHud();
  };

  const exit = () => {
    hudEl.classList.add('hidden');
    hudEl.innerHTML = '';
  };

  const getCameraTarget = (outPos: THREE.Vector3, outLook: THREE.Vector3) => {
    const localCam = new THREE.Vector3(-2.4, 3.8, 7.6);
    const localLook = new THREE.Vector3(1.6, 2.2, -1.0);
    outPos.copy(localCam).applyMatrix4(root.matrixWorld);
    outLook.copy(localLook).applyMatrix4(root.matrixWorld);
  };

  const update = (dt: number, elapsed: number, isActive: boolean) => {
    // Passive empire income prints EVEN WHILE DRIVING AROUND OR PLAYING OTHER MINIGAMES!
    const cps = getCps();
    if (cps > 0) {
      passiveAccum += cps * dt;
      if (passiveAccum >= 10) {
        const payout = Math.floor(passiveAccum);
        passiveAccum -= payout;
        ctx.addWealth(payout);
        if (isActive) renderHud();
      }
    }

    // Animate 3D throne & purchased permanent upgrades!
    throneBounce = Math.max(0, throneBounce - dt * 5);
    throneSculpt.scale.set(
      1 + throneBounce * 0.12,
      1 - throneBounce * 0.08,
      1 + throneBounce * 0.12,
    );
    tCrown.rotation.y = elapsed * 2.1;

    if (propBidet.visible) bidetSparkle.rotation.y = elapsed * 3;
    if (propChandelier.visible) propChandelier.rotation.y = elapsed * 0.45;
    if (propHeli.visible) {
      heliRotor.rotation.y += dt * 22;
      propHeli.position.y = 4.8 + Math.sin(elapsed * 2.2) * 0.25;
      propHeli.rotation.y = Math.sin(elapsed * 0.6) * 0.3;
    }
    if (propReactor.visible) {
      coreDiamond.rotation.y = elapsed * 2.5;
      gyro1.rotation.x = elapsed * 1.4;
      gyro1.rotation.y = elapsed * 0.9;
      gyro2.rotation.z = -elapsed * 1.8;
      gyro2.rotation.x = elapsed * 1.1;
    }
  };

  return {
    id: 'tycoon',
    group: root,
    enter,
    exit,
    update,
    getCameraTarget,
    onPointerDown: (ndc) => {
      raycaster.setFromCamera(ndc, ctx.camera);
      if (raycaster.intersectObjects(clickTargets, true).length > 0) {
        doThroneClick();
      }
    },
    onKeyDown: (code) => {
      if (code === 'Space') doThroneClick();
    },
  };
}
