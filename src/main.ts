import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createLuxuryMaterials, createOligarchEnvironment } from './materials/goldTextures';
import { buildPalaceEnvironment } from './scene/buildPalace';
import { buildGoldMonument } from './scene/buildMonument';
import { buildRoyalGoldToilet } from './scene/buildToilet';
import { buildGoldPalaceCar } from './scene/buildCar';
import { createGoldRainSystem } from './scene/goldRain';
import { LuxuryAudioEngine } from './audio/luxuryAudio';
import { GoldSparkleCursor } from './ui/sparkles';
import { PalaceMinimap } from './ui/minimap';

import {
  MinigameContext,
  MinigameController,
  MinigameId,
  WING_ZONES,
  WingZone,
  formatGoldCash,
  getOligarchRank,
  loadEmpireSave,
  saveEmpireState,
} from './games/types';
import { createGeyserMinigame } from './games/geyserGame';
import { createLaserMinigame } from './games/laserGame';
import { createTycoonMinigame } from './games/tycoonGame';
import { createStackerMinigame } from './games/stackerGame';

// ============================================================================
// 1. RENDERER, SCENE, CAMERA & POST-PROCESSING (UNREAL BLOOM!)
// ============================================================================
const canvas = document.getElementById('palace-canvas') as HTMLCanvasElement;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070301);
scene.fog = new THREE.FogExp2(0x0c0502, 0.0145);

// Procedural Dubai Penthouse / Vault Studio HDRI environment for blinding 24K gold reflections!
scene.environment = createOligarchEnvironment(renderer);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(0, 4.4, 14.8);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.34,
  0.42,
  0.92,
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ============================================================================
// 2. DRAMATIC PALACE LIGHTING
// ============================================================================
const ambient = new THREE.AmbientLight(0xffd88a, 0.3);
scene.add(ambient);

const keyDir = new THREE.DirectionalLight(0xfff0c2, 1.35);
keyDir.position.set(10, 22, 14);
keyDir.castShadow = true;
keyDir.shadow.mapSize.set(1024, 1024);
scene.add(keyDir);

const rimCrimson = new THREE.PointLight(0xb80d2c, 6, 30, 1.6);
rimCrimson.position.set(-9, 3.5, -5);
scene.add(rimCrimson);

const rimAmber = new THREE.PointLight(0xffa619, 6, 32, 1.6);
rimAmber.position.set(9, 4.2, -4);
scene.add(rimAmber);

// ============================================================================
// 3. ASSEMBLE THE 24K ESTATE, MONUMENT, SOLID-GOLD TOILET & ROLLS-PHANTOM CAR
// ============================================================================
const materials = createLuxuryMaterials();

const palace = buildPalaceEnvironment(materials);
scene.add(palace.group);

const monument = buildGoldMonument(materials);
monument.group.position.set(0, 0, -7.2);
scene.add(monument.group);

const toilet = buildRoyalGoldToilet(materials);
toilet.group.position.set(0, 0, 2.3);
scene.add(toilet.group);

const goldCar = buildGoldPalaceCar(materials);
scene.add(goldCar.group);

const goldRain = createGoldRainSystem(materials);
scene.add(goldRain.group);

// ============================================================================
// 4. SHARED EMPIRE ECONOMY, AUDIO, SPARKLES & MINIMAP
// ============================================================================
const audio = new LuxuryAudioEngine();
const sparkleCursor = new GoldSparkleCursor();
const minimap = new PalaceMinimap(document.getElementById('palace-minimap') as HTMLCanvasElement);

const empireSave = loadEmpireSave();
const persistSave = () => saveEmpireState(empireSave);

const hudWealthEl = document.getElementById('hud-wealth')!;
const hudRankEl = document.getElementById('hud-rank')!;
const hudSpeedEl = document.getElementById('hud-speed')!;
const servantBadgeEl = document.getElementById('servant-badge')!;

let servantMode = false;
let servantCrawlTimer = 0;

function upgradeToRoyalty(enableAudio: boolean, reasonToast?: string): void {
  if (!servantMode) return;
  servantMode = false;
  servantBadgeEl.classList.add('hidden');
  if (enableAudio && !audio.isMusicPlaying()) {
    audio.startMusic();
    updateAudioButtons(true);
  }
  audio.playChampagnePop();
  goldRain.makeItRain(1.4);
  monument.pulseBling();
  refreshWealthHud();
  showToast(
    reasonToast ?? '👑 NOBILITY PURCHASED — SERVANT PASS BURNED IN 24K FIRE!',
  );
}

function refreshWealthHud(): void {
  hudWealthEl.textContent = formatGoldCash(empireSave.wealth);
  if (servantMode && empireSave.wealth >= 15_000) {
    upgradeToRoyalty(
      false,
      '👑 YOU EARNED $15,000 & BOUGHT YOUR WAY OUT OF PEASANTRY — ROYALTY GRANTED!',
    );
    return;
  }
  hudRankEl.textContent = servantMode
    ? 'UNINVITED SERVANT (SILENT)'
    : getOligarchRank(empireSave.wealth);
}
refreshWealthHud();

let blingNormalized = 0.72;
let flushCount = 201;
let screenShake = 0;

const toastEl = document.getElementById('royal-toast')!;
let toastTimer: number | null = null;

function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3200);
}

// ============================================================================
// 5. MOUNT ALL 4 PHYSICAL 3D PALACE MINIGAME WINGS!
// ============================================================================
type AppMode = 'tour' | 'orbit' | 'drive' | 'minigame';
let appMode: AppMode = 'tour';
let activeMinigame: MinigameController | null = null;
let nearbyZone: WingZone | null = null;

const minigameHudEl = document.getElementById('minigame-hud')!;
const driveHudEl = document.getElementById('drive-hud')!;
const zonePromptEl = document.getElementById('zone-prompt')!;
const zpEyebrowEl = document.getElementById('zp-eyebrow')!;
const zpTitleEl = document.getElementById('zp-title')!;
const zpSubEl = document.getElementById('zp-sub')!;

const mgContext: MinigameContext = {
  scene,
  camera,
  addWealth: (delta) => {
    empireSave.wealth += delta;
    persistSave();
    refreshWealthHud();
  },
  getWealth: () => empireSave.wealth,
  spendWealth: (cost) => {
    if (empireSave.wealth < cost) return false;
    empireSave.wealth -= cost;
    persistSave();
    refreshWealthHud();
    return true;
  },
  recordBestScore: (id, score) => {
    if (score > (empireSave.bestScores[id] ?? 0)) {
      empireSave.bestScores[id] = score;
      persistSave();
    }
  },
  getBestScore: (id) => empireSave.bestScores[id] ?? 0,
  showToast,
  exitMinigame: () => exitActiveMinigame(),
  triggerGoldBurst: (origin) => goldRain.goldenGeyser(origin),
};

const minigames: Record<MinigameId, MinigameController> = {
  geyser: createGeyserMinigame(materials, audio, mgContext, minigameHudEl),
  laser: createLaserMinigame(materials, audio, mgContext, minigameHudEl),
  tycoon: createTycoonMinigame(materials, audio, mgContext, empireSave, persistSave, minigameHudEl),
  stacker: createStackerMinigame(materials, audio, mgContext, minigameHudEl),
};

Object.values(minigames).forEach((mg) => scene.add(mg.group));

// ============================================================================
// 6. MODE TRANSITIONS: TOUR <-> ORBIT <-> DRIVE <-> MINIGAME
// ============================================================================
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 2.6;
controls.maxDistance = 38;
controls.target.set(0, 1.9, 2.3);
controls.enabled = false;

interface CameraKeyframe {
  pos: THREE.Vector3;
  look: THREE.Vector3;
}

const keyframes: CameraKeyframe[] = [
  { pos: new THREE.Vector3(0, 4.4, 15.6), look: new THREE.Vector3(0, 3.2, -5.2) },
  { pos: new THREE.Vector3(6.6, 4.2, 6.4), look: new THREE.Vector3(-1.8, 3.3, -5.8) },
  { pos: new THREE.Vector3(-2.55, 2.75, 6.65), look: new THREE.Vector3(1.15, 1.65, 2.3) },
  { pos: new THREE.Vector3(5.6, 6.4, 8.8), look: new THREE.Vector3(0, 5.1, -4.4) },
  { pos: new THREE.Vector3(0, 3.8, 12.2), look: new THREE.Vector3(0, 3.6, -6.2) },
];

const targetCamPos = new THREE.Vector3().copy(keyframes[0].pos);
const targetCamLook = new THREE.Vector3().copy(keyframes[0].look);
const currentCamLook = new THREE.Vector3().copy(keyframes[0].look);

let scrollProgress = 0;
const pointerNDC = new THREE.Vector2(0, 0);

function updateScrollProgress(): void {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

const keysPressed = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  boost: false,
};

function clearCarKeys(): void {
  keysPressed.forward = false;
  keysPressed.backward = false;
  keysPressed.left = false;
  keysPressed.right = false;
  keysPressed.boost = false;
  goldCar.setControls(keysPressed);
}

function syncBodyModeClasses(): void {
  document.body.classList.toggle('orbit-active', appMode === 'orbit');
  document.body.classList.toggle('drive-active', appMode === 'drive');
  document.body.classList.toggle('minigame-active', appMode === 'minigame');

  document.getElementById('orbit-banner')?.classList.toggle('hidden', appMode !== 'orbit');
  document.getElementById('btn-orbit-dock')?.classList.toggle('active', appMode === 'orbit');
  const orbitLabel = document.getElementById('orbit-label');
  if (orbitLabel) orbitLabel.textContent = appMode === 'orbit' ? 'Exit Orbit' : 'Free Orbit';

  driveHudEl.classList.toggle('hidden', appMode !== 'drive');
  palace.setBeaconsVisible(appMode !== 'minigame');
  if (appMode !== 'drive') {
    zonePromptEl.classList.add('hidden');
    palace.highlightZone(null);
  }
}

const DON_QUIPS = [
  '👑 SHEIKH DON 201: "YALLA HABIBI! FLOOR THE 24K V12!"',
  '🐆 SHEIKH DON 201: "MY CHEETAH REFUSES TO RIDE IN ANYTHING UNDER 24 KARATS!"',
  '🚽 SHEIKH DON 201: "PORCELAIN? DISGUSTING! FLUSH IT IN SOLID GOLD!"',
  '💎 SHEIKH DON 201: "I HAD THIS MARBLE AIRLIFTED BY THREE GOLD HELICOPTERS!"',
  '🎺 SHEIKH DON 201: "MAKE WAY PEASANTS — KISS THE 24-KARAT RING!"',
  '☀️ SHEIKH DON 201: "MINIMALISM IS A CRIME AGAINST MY BLOODLINE!"',
];
let quipIdx = 0;
function speakDonQuip(): void {
  showToast(DON_QUIPS[quipIdx % DON_QUIPS.length]);
  quipIdx++;
}

function enterDriveMode(): void {
  if (activeMinigame) {
    activeMinigame.exit();
    activeMinigame = null;
  }
  controls.enabled = false;
  appMode = 'drive';
  syncBodyModeClasses();
  if (!servantMode) audio.playCarHorn();
  showToast(
    servantMode
      ? '🧹 SECURITY!! WHO GAVE THE BACK-HATCH SERVANT THE KEYS TO MY 24K DON-MOBILE?!'
      : '🚗 24K ROLLS-PHANTOM ENGAGED — DRIVE TO ANY OF THE 4 WINGS TO PLAY!',
  );
}

function exitDriveMode(): void {
  clearCarKeys();
  appMode = 'tour';
  controls.enabled = false;
  syncBodyModeClasses();
  showToast('📜 RETURNED TO IMPERIAL GUIDED TOUR');
}

function enterMinigame(id: MinigameId): void {
  clearCarKeys();
  if (activeMinigame) activeMinigame.exit();
  activeMinigame = minigames[id];
  appMode = 'minigame';
  controls.enabled = false;
  syncBodyModeClasses();
  activeMinigame.enter();
  const zone = WING_ZONES.find((z) => z.id === id)!;
  showToast(`${zone.icon} ENTERED ${zone.name}`);
}

function exitActiveMinigame(): void {
  if (activeMinigame) {
    activeMinigame.exit();
    activeMinigame = null;
  }
  appMode = 'drive';
  syncBodyModeClasses();
  showToast('🚗 BACK BEHIND THE WHEEL — CRUISE TO ANOTHER WING!');
}

function setOrbitMode(active: boolean, focusToilet = false): void {
  if (activeMinigame) {
    activeMinigame.exit();
    activeMinigame = null;
  }
  clearCarKeys();
  appMode = active ? 'orbit' : 'tour';
  controls.enabled = active;
  syncBodyModeClasses();

  if (active) {
    if (focusToilet) {
      controls.target.set(0, 1.55, 2.3);
      camera.position.set(2.35, 2.85, 6.1);
    } else {
      controls.target.copy(currentCamLook);
    }
    controls.update();
    showToast('🎥 FREE 360° PALACE ORBIT — CLICK THE GOLD TOILET TO FLUSH');
  } else {
    showToast('📜 RETURNED TO IMPERIAL GUIDED TOUR');
  }
}

// ============================================================================
// 7. EXISTING PALACE ACTIONS & BLING DIAL
// ============================================================================
function triggerToiletFlush(): void {
  toilet.flush();
  goldRain.goldenGeyser(toilet.bowlWorldPosition());
  if (!servantMode) audio.playToiletFlush();
  screenShake = 0.24;
  flushCount++;
  const statEl = document.getElementById('stat-flushes');
  if (statEl) statEl.textContent = String(flushCount);

  if (servantMode) {
    showToast('🚨 SECURITY! A SERVANT TOUCHED THE 24K TOILET — SANITIZE IT WITH CHAMPAGNE!');
    return;
  }

  const proclamations = [
    '🚽 24K THRONE FLUSHED — LIQUID GOLD VORTEX ENGAGED',
    '👑 IMPERIAL FLUSH COMPLETE — +85 BULLION COINS MINTED',
    '✨ PORCELAIN DEFEATED — THE DON APPROVES THIS FLUSH',
    '💎 GOLDEN GEYSER DEPLOYED — TAX DEDUCTIBLE OPULENCE',
  ];
  showToast(proclamations[flushCount % proclamations.length]);
}

function triggerMakeItRain(): void {
  goldRain.makeItRain(1.0 + blingNormalized * 0.6);
  monument.pulseBling();
  audio.playCoinShower();
  showToast('🪙 MAKING IT RAIN 24K BULLION — MIND THE MARBLE FLOOR');
}

function applyBlingIntensity(dialValue: number): void {
  blingNormalized = (dialValue - 1) / 10;
  bloomPass.strength = 0.14 + blingNormalized * 0.44;
  bloomPass.threshold = 1.08 - blingNormalized * 0.34;
  bloomPass.radius = 0.3 + blingNormalized * 0.38;
  renderer.toneMappingExposure = 0.92 + blingNormalized * 0.24;

  materials.goldMirror.envMapIntensity = 0.95 + blingNormalized * 0.65;
  materials.goldBaroque.envMapIntensity = 0.8 + blingNormalized * 0.5;
  sparkleCursor.setBlingLevel(blingNormalized);

  const readout = document.getElementById('bling-readout');
  if (readout) {
    readout.textContent =
      dialValue >= 11 ? '11 / 11 (RETINA HAZARD)' : `${dialValue} / 11`;
  }
}

// ============================================================================
// 8. WIRE UP DOM BUTTONS, VELVET BOUNCER REJECTION & SERVANT'S HATCH APPROACH
// ============================================================================
const entranceOverlay = document.getElementById('velvet-entrance')!;
const entranceCard = document.getElementById('entrance-card')!;
const entranceStepMain = document.getElementById('entrance-step-main')!;
const entranceStepRejected = document.getElementById('entrance-step-rejected')!;

const enterAsSovereign = (bribed = false) => {
  servantMode = false;
  servantBadgeEl.classList.add('hidden');
  entranceOverlay.classList.add('open');
  audio.startMusic();
  audio.playChampagnePop();
  updateAudioButtons(true);
  refreshWealthHud();
  window.setTimeout(() => {
    goldRain.makeItRain(1.3);
    monument.pulseBling();
    if (bribed) {
      showToast('💎 $10M BRIBE ACCEPTED — VELVET ROPES PARTED FOR ROYALTY!');
    }
  }, 450);
};

const enterViaServantHatch = () => {
  servantMode = true;
  servantCrawlTimer = 3.2;
  // Drop camera super low near the floor outside the golden lions so peasants crawl in looking UP!
  camera.position.set(-12.2, 0.82, 24.5);
  currentCamLook.set(0, 4.8, -5.0);

  entranceOverlay.classList.add('hatch-open', 'open');
  servantBadgeEl.classList.remove('hidden');
  refreshWealthHud();

  window.setTimeout(() => {
    showToast('🧹 SERVANT’S HATCH OPENED — EYES ON THE FLOOR, DO NOT BREATHE ON THE MARBLE!');
  }, 400);
};

document.getElementById('btn-enter-sound')?.addEventListener('click', () => enterAsSovereign(false));

document.getElementById('btn-peasant-attempt')?.addEventListener('click', () => {
  entranceStepMain.classList.add('hidden');
  entranceStepRejected.classList.remove('hidden');
  entranceCard.classList.remove('bouncer-shake');
  void entranceCard.offsetWidth;
  entranceCard.classList.add('bouncer-shake');
});

document.getElementById('btn-bribe-bouncer')?.addEventListener('click', () => enterAsSovereign(true));
document.getElementById('btn-servant-hatch')?.addEventListener('click', () => enterViaServantHatch());
document.getElementById('btn-upgrade-royalty')?.addEventListener('click', () => upgradeToRoyalty(true));

document.querySelectorAll('.js-drive-palace').forEach((btn) => {
  btn.addEventListener('click', () => enterDriveMode());
});

document.querySelectorAll('.js-exit-drive').forEach((btn) => {
  btn.addEventListener('click', () => exitDriveMode());
});

document.getElementById('btn-enter-zone')?.addEventListener('click', () => {
  if (nearbyZone) enterMinigame(nearbyZone.id);
});

// Quick chauffeur valet buttons in the driving wing legend (drives/warps your Rolls right onto that wing's pad!)
document.querySelectorAll('.dw-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-warp') as MinigameId | null;
    const zone = WING_ZONES.find((z) => z.id === id);
    if (!zone) return;
    goldCar.position.set(zone.padPosition.x, 0, zone.padPosition.z);
    goldCar.group.position.copy(goldCar.position);
    audio.playCarHorn();
    showToast(`🚗 CHAUFFEURED TO ${zone.name} — PRESS E TO ENTER!`);
  });
});

document.querySelectorAll('.js-make-rain').forEach((btn) => {
  btn.addEventListener('click', () => triggerMakeItRain());
});

document.querySelectorAll('.js-flush-throne').forEach((btn) => {
  btn.addEventListener('click', () => triggerToiletFlush());
});

document.querySelectorAll('.js-toggle-orbit').forEach((btn) => {
  btn.addEventListener('click', () => {
    const isFromThrone = btn.closest('#throne') !== null;
    setOrbitMode(appMode !== 'orbit', isFromThrone);
  });
});

const lidBtn = document.getElementById('btn-toggle-lid');
lidBtn?.addEventListener('click', () => {
  toilet.toggleLid();
  const open = toilet.isLidOpen();
  lidBtn.textContent = open ? '👑 CLOSE GOLDEN LID' : '👑 LIFT GOLDEN LID';
  showToast(open ? '👑 ROYAL GOLDEN LID RAISED — BEHOLD THE VORTEX' : '👑 ROYAL GOLDEN LID SEALED');
});

const audioBtn = document.getElementById('btn-audio-dock');
const audioIcon = document.getElementById('audio-icon');
const audioLabel = document.getElementById('audio-label');

function updateAudioButtons(playing: boolean): void {
  audioBtn?.classList.toggle('active', playing);
  if (audioIcon) audioIcon.textContent = playing ? '🔊' : '🔇';
  if (audioLabel) audioLabel.textContent = playing ? 'Lounge On' : 'Audio Off';
}

audioBtn?.addEventListener('click', () => {
  const playing = audio.toggleMusic();
  updateAudioButtons(playing);
  if (playing && servantMode) {
    upgradeToRoyalty(false, '👑 SOUND ENABLED — SERVANT PASS UPGRADED TO SOVEREIGN VIP!');
    return;
  }
  showToast(playing ? '🎷 DUBAI PENTHOUSE LOUNGE AUDIO ACTIVATED' : '🔇 ROYAL ORCHESTRA SILENCED');
});

const blingSlider = document.getElementById('bling-slider') as HTMLInputElement | null;
blingSlider?.addEventListener('input', () => {
  const v = parseFloat(blingSlider.value);
  applyBlingIntensity(v);
  if (v >= 11) {
    showToast('☀️ BLING OVERDRIVE 11/11 — PUT ON DESIGNER SUNGLASSES');
  }
});
applyBlingIntensity(8);

// Satirical "Request an Audience" Form
const audienceForm = document.getElementById('audience-form') as HTMLFormElement | null;
const audienceGranted = document.getElementById('audience-granted');
audienceForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  audienceForm.classList.add('hidden');
  audienceGranted?.classList.remove('hidden');
  audio.playChampagnePop();
  goldRain.makeItRain(1.4);
  monument.pulseBling();
  showToast('🍾 TRIBUTE ACCEPTED — THE DON HAS NOTED YOUR LIQUIDITY');
});

document.getElementById('btn-reset-audience')?.addEventListener('click', () => {
  audienceForm?.reset();
  audienceForm?.classList.remove('hidden');
  audienceGranted?.classList.add('hidden');
});

// Keyboard handling for Driving Mode + Minigames!
window.addEventListener('keydown', (e) => {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (appMode === 'minigame' && activeMinigame) {
    if (e.code === 'Escape') {
      exitActiveMinigame();
      return;
    }
    if (e.code === 'Space') e.preventDefault();
    activeMinigame.onKeyDown?.(e.code);
    return;
  }

  if (appMode === 'drive') {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === 'KeyW' || e.code === 'ArrowUp') keysPressed.forward = true;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') keysPressed.backward = true;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') keysPressed.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') keysPressed.right = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'Space') {
      keysPressed.boost = true;
    }
    goldCar.setControls(keysPressed);

    if (e.code === 'KeyH') {
      audio.playCarHorn();
      goldRain.goldenGeyser(goldCar.position.clone().add(new THREE.Vector3(0, 0.8, 0)));
      speakDonQuip();
    }
    if ((e.code === 'KeyE' || e.code === 'Enter') && nearbyZone) {
      enterMinigame(nearbyZone.id);
    }
    if (e.code === 'Escape') {
      exitDriveMode();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (appMode === 'minigame' && activeMinigame) {
    activeMinigame.onKeyUp?.(e.code);
    return;
  }
  if (e.code === 'KeyW' || e.code === 'ArrowUp') keysPressed.forward = false;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') keysPressed.backward = false;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keysPressed.left = false;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keysPressed.right = false;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'Space') {
    keysPressed.boost = false;
  }
  goldCar.setControls(keysPressed);
});

// ============================================================================
// 9. 3D RAYCASTING (TOILET, MONUMENT, PARKED 24K CAR & ACTIVE MINIGAMES)
// ============================================================================
const raycaster = new THREE.Raycaster();
const tooltipEl = document.getElementById('scene-tooltip')!;
let hoveredTarget: 'toilet' | 'monument' | 'car' | null = null;
let pointerDownPos = { x: 0, y: 0 };

window.addEventListener(
  'pointermove',
  (e) => {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (appMode === 'minigame' && activeMinigame) {
      tooltipEl.classList.add('hidden');
      activeMinigame.onPointerMove?.(pointerNDC);
      return;
    }

    if (appMode === 'drive') {
      tooltipEl.classList.add('hidden');
      document.body.style.cursor = '';
      return;
    }

    const targetEl = e.target as HTMLElement | null;
    const blockedByUI =
      targetEl &&
      (targetEl.closest('.palace-card') ||
        targetEl.closest('.oligarch-dock') ||
        targetEl.closest('.imperial-header') ||
        targetEl.closest('.velvet-entrance:not(.open)') ||
        targetEl.closest('.jewel-card') ||
        targetEl.closest('.hero-bottom-overlay'));

    if (blockedByUI) {
      hoveredTarget = null;
      tooltipEl.classList.add('hidden');
      return;
    }

    raycaster.setFromCamera(pointerNDC, camera);
    if (raycaster.intersectObjects(goldCar.interactiveMeshes, true).length > 0) {
      hoveredTarget = 'car';
      tooltipEl.textContent = '🚗 CLICK TO DRIVE THE 24K ROLLS-PHANTOM!';
      tooltipEl.style.left = `${e.clientX}px`;
      tooltipEl.style.top = `${e.clientY}px`;
      tooltipEl.classList.remove('hidden');
      document.body.style.cursor = 'pointer';
      return;
    }

    if (raycaster.intersectObjects(toilet.interactiveMeshes, true).length > 0) {
      hoveredTarget = 'toilet';
      tooltipEl.textContent = '🚽 CLICK TO FLUSH THE 24K GOLD TOILET';
      tooltipEl.style.left = `${e.clientX}px`;
      tooltipEl.style.top = `${e.clientY}px`;
      tooltipEl.classList.remove('hidden');
      document.body.style.cursor = 'pointer';
      return;
    }

    if (raycaster.intersectObjects(monument.interactiveMeshes, true).length > 0) {
      hoveredTarget = 'monument';
      tooltipEl.textContent = '✨ CLICK TO MAKE IT RAIN 24K BULLION';
      tooltipEl.style.left = `${e.clientX}px`;
      tooltipEl.style.top = `${e.clientY}px`;
      tooltipEl.classList.remove('hidden');
      document.body.style.cursor = 'pointer';
      return;
    }

    hoveredTarget = null;
    tooltipEl.classList.add('hidden');
    document.body.style.cursor = '';
  },
  { passive: true },
);

window.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };

  if (appMode === 'minigame' && activeMinigame) {
    const el = e.target as HTMLElement | null;
    if (el && (el.closest('button') || el.closest('.baroque-frame'))) return;
    activeMinigame.onPointerDown?.(pointerNDC);
  }
});

window.addEventListener('pointerup', (e) => {
  if (appMode === 'minigame' || appMode === 'drive') return;
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) return;

  if (hoveredTarget === 'car') {
    enterDriveMode();
  } else if (hoveredTarget === 'toilet') {
    triggerToiletFlush();
  } else if (hoveredTarget === 'monument') {
    triggerMakeItRain();
  }
});

// ============================================================================
// 10. RESIZE HANDLER & 60FPS ANIMATION LOOP
// ============================================================================
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
});

const clock = new THREE.Clock();
let boostCoinCooldown = 0;

function animate(): void {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Update core palace & vehicle
  palace.update(dt, elapsed, blingNormalized);
  monument.update(dt, elapsed);
  toilet.update(dt, elapsed);
  goldCar.update(dt, elapsed, appMode === 'drive');
  goldRain.update(dt, elapsed, blingNormalized);
  sparkleCursor.update(dt);

  // Update all 4 3D minigame wings (keeps passive tycoon income & background wing animations alive!)
  for (const mg of Object.values(minigames)) {
    mg.update(dt, elapsed, appMode === 'minigame' && activeMinigame === mg);
  }

  // Driving Mode gameplay logic: courtyard coin pickups, boost coin exhaust, wing proximity detection & minimap
  if (appMode === 'drive') {
    const picked = palace.collectCourtyardCoins(goldCar.position);
    if (picked > 0) {
      const cash = picked * 250;
      empireSave.wealth += cash;
      persistSave();
      refreshWealthHud();
      audio.playPickupChime(2);
      if (Math.random() < 0.45) speakDonQuip();
    }

    if (goldCar.isBoosting) {
      boostCoinCooldown -= dt;
      if (boostCoinCooldown <= 0) {
        boostCoinCooldown = 0.28;
        const tailPos = goldCar.position.clone().add(new THREE.Vector3(0, 0.5, 0));
        goldRain.goldenGeyser(tailPos);
      }
    }

    // Detect if car drove onto one of the 4 glowing golden Wing Pads!
    let foundZone: WingZone | null = null;
    for (const z of WING_ZONES) {
      const dist = Math.hypot(
        goldCar.position.x - z.padPosition.x,
        goldCar.position.z - z.padPosition.z,
      );
      if (dist < 4.5) {
        foundZone = z;
        break;
      }
    }

    if (foundZone?.id !== nearbyZone?.id) {
      nearbyZone = foundZone;
      palace.highlightZone(nearbyZone?.id ?? null);
      if (nearbyZone) {
        zpEyebrowEl.textContent = `✦ ${nearbyZone.icon} PALACE WING ENTRANCE ✦`;
        zpTitleEl.textContent = nearbyZone.name;
        zpSubEl.textContent = nearbyZone.subtitle;
        zonePromptEl.classList.remove('hidden');
      } else {
        zonePromptEl.classList.add('hidden');
      }
    }

    hudSpeedEl.textContent = String(Math.round(Math.abs(goldCar.speed) * 6.8));
    minimap.render(goldCar.position, goldCar.heading, nearbyZone?.id ?? null);

    // Smooth cinematic 3rd-person chase camera behind the 24K Rolls-Phantom!
    goldCar.getChaseCamera(targetCamPos, targetCamLook);
    camera.position.lerp(targetCamPos, Math.min(1, dt * 6.2));
    currentCamLook.lerp(targetCamLook, Math.min(1, dt * 8.0));
    camera.lookAt(currentCamLook);
  } else if (appMode === 'minigame' && activeMinigame) {
    activeMinigame.getCameraTarget(targetCamPos, targetCamLook);
    camera.position.lerp(targetCamPos, Math.min(1, dt * 5.8));
    currentCamLook.lerp(targetCamLook, Math.min(1, dt * 6.5));
    camera.lookAt(currentCamLook);
  } else if (appMode === 'orbit') {
    controls.update();
  } else {
    // Guided Scroll Tour Camera (with humiliating low-crawl approach if entering via Servant's Hatch!)
    if (servantCrawlTimer > 0) {
      servantCrawlTimer = Math.max(0, servantCrawlTimer - dt);
      const crawlT = 1 - servantCrawlTimer / 3.2; // 0 -> 1
      const bob = Math.sin(elapsed * 9) * 0.14 * (1 - crawlT);
      targetCamPos.set(
        THREE.MathUtils.lerp(-12.2, keyframes[0].pos.x, crawlT * crawlT),
        THREE.MathUtils.lerp(0.82, keyframes[0].pos.y, crawlT * crawlT) + bob,
        THREE.MathUtils.lerp(24.5, keyframes[0].pos.z, crawlT),
      );
      targetCamLook.set(0, THREE.MathUtils.lerp(5.2, keyframes[0].look.y, crawlT), -5.0);
      camera.position.lerp(targetCamPos, Math.min(1, dt * 3.5));
      currentCamLook.lerp(targetCamLook, Math.min(1, dt * 3.5));
      camera.lookAt(currentCamLook);
    } else {
      const segCount = keyframes.length - 1;
      const scaled = scrollProgress * segCount;
      const idx = Math.min(segCount - 1, Math.floor(scaled));
      const localT = scaled - idx;
      const smoothT = localT * localT * (3 - 2 * localT);

      targetCamPos.lerpVectors(keyframes[idx].pos, keyframes[idx + 1].pos, smoothT);
      targetCamLook.lerpVectors(keyframes[idx].look, keyframes[idx + 1].look, smoothT);

      const swayX = pointerNDC.x * 0.75 + Math.sin(elapsed * 0.45) * 0.22;
      const swayY = pointerNDC.y * 0.4 + Math.cos(elapsed * 0.6) * 0.12;
      targetCamPos.x += swayX;
      targetCamPos.y += swayY;

      camera.position.lerp(targetCamPos, Math.min(1, dt * 4.2));
      currentCamLook.lerp(targetCamLook, Math.min(1, dt * 4.5));

      if (screenShake > 0.001) {
        camera.position.x += (Math.random() - 0.5) * screenShake;
        camera.position.y += (Math.random() - 0.5) * screenShake;
        screenShake *= Math.pow(0.08, dt);
      }

      camera.lookAt(currentCamLook);
    }
  }

  composer.render();
}

animate();
