import * as THREE from 'three';

export type MinigameId = 'geyser' | 'laser' | 'tycoon' | 'stacker';

export interface WingZone {
  id: MinigameId;
  name: string;
  shortName: string;
  subtitle: string;
  icon: string;
  accentHex: number;
  position: THREE.Vector3; // Center of the architectural pavilion
  padPosition: THREE.Vector3; // Drive-in glowing golden floor pad
  facingAngle: number; // Direction pavilion opens toward center
}

export const PALACE_RADIUS = 44;

export const WING_ZONES: WingZone[] = [
  {
    id: 'geyser',
    name: 'THE ROYAL THRONE GEYSER',
    shortName: 'GEYSER',
    subtitle: 'Catch erupting 24K coins & crowns while dodging Peasant Porcelain',
    icon: '🚽',
    accentHex: 0xffd740,
    position: new THREE.Vector3(-22, 0, -18),
    padPosition: new THREE.Vector3(-17.8, 0, -14.2),
    facingAngle: Math.atan2(18, 22),
  },
  {
    id: 'laser',
    name: 'THE MIDAS LASER GALLERY',
    shortName: 'LASER',
    subtitle: 'Zap minimalist websites & ceramic toilets into solid 24K gold',
    icon: '🔫',
    accentHex: 0xff4060,
    position: new THREE.Vector3(22, 0, -18),
    padPosition: new THREE.Vector3(17.8, 0, -14.2),
    facingAngle: Math.atan2(18, -22),
  },
  {
    id: 'tycoon',
    name: 'THE IMPERIAL VAULT TYCOON',
    shortName: 'TYCOON',
    subtitle: 'Click & polish the Master Throne to spawn permanent 3D palace upgrades',
    icon: '👑',
    accentHex: 0xffe670,
    position: new THREE.Vector3(-22, 0, 18),
    padPosition: new THREE.Vector3(-17.8, 0, 14.2),
    facingAngle: Math.atan2(-18, 22),
  },
  {
    id: 'stacker',
    name: 'THE BURJ 201 TOWER SITE',
    shortName: 'BURJ 201',
    subtitle: 'Drop swinging 24K bullion slabs to build the tackiest skyscraper',
    icon: '🏗️',
    accentHex: 0xffb32c,
    position: new THREE.Vector3(22, 0, 18),
    padPosition: new THREE.Vector3(17.8, 0, 14.2),
    facingAngle: Math.atan2(-18, -22),
  },
];

export interface EmpireSave {
  wealth: number;
  bestScores: Record<MinigameId, number>;
  tycoonLevels: Record<string, number>;
}

const STORAGE_KEY = '201_creations_empire_v1';

export function loadEmpireSave(): EmpireSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EmpireSave>;
      return {
        wealth: typeof parsed.wealth === 'number' ? parsed.wealth : 2500,
        bestScores: {
          geyser: parsed.bestScores?.geyser ?? 0,
          laser: parsed.bestScores?.laser ?? 0,
          tycoon: parsed.bestScores?.tycoon ?? 0,
          stacker: parsed.bestScores?.stacker ?? 0,
        },
        tycoonLevels: parsed.tycoonLevels ?? {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    wealth: 2500,
    bestScores: { geyser: 0, laser: 0, tycoon: 0, stacker: 0 },
    tycoonLevels: {},
  };
}

export function saveEmpireState(state: EmpireSave): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getOligarchRank(wealth: number): string {
  if (wealth >= 10_000_000) return 'SUPREME 201 EMPEROR';
  if (wealth >= 1_000_000) return 'SOVEREIGN 201 DON';
  if (wealth >= 250_000) return 'DUBAI PENTHOUSE MOGUL';
  if (wealth >= 75_000) return 'MEGA-YACHT COLLECTOR';
  if (wealth >= 20_000) return 'GOLD-PLATED LANDLORD';
  if (wealth >= 5_000) return 'TRUST-FUND VISCOUNT';
  return 'BROKE MILLIONAIRE';
}

export function formatGoldCash(amount: number): string {
  if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  return `$${Math.floor(amount).toLocaleString()}`;
}

export interface MinigameContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  addWealth: (delta: number) => void;
  getWealth: () => number;
  spendWealth: (cost: number) => boolean;
  recordBestScore: (id: MinigameId, score: number) => void;
  getBestScore: (id: MinigameId) => number;
  showToast: (msg: string) => void;
  exitMinigame: () => void;
  triggerGoldBurst: (origin: THREE.Vector3) => void;
}

export interface MinigameController {
  id: MinigameId;
  group: THREE.Group;
  enter: () => void;
  exit: () => void;
  update: (dt: number, elapsed: number, isActive: boolean) => void;
  getCameraTarget: (outPos: THREE.Vector3, outLook: THREE.Vector3) => void;
  onPointerMove?: (ndc: THREE.Vector2) => void;
  onPointerDown?: (ndc: THREE.Vector2) => void;
  onKeyDown?: (code: string) => void;
  onKeyUp?: (code: string) => void;
}
