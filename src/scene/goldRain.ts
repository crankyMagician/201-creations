import * as THREE from 'three';
import { LuxuryMaterials } from '../materials/goldTextures';

interface RigidParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  active: boolean;
  bounces: number;
  life: number;
  ambient: boolean;
}

export interface GoldRainController {
  group: THREE.Group;
  makeItRain: (intensity?: number) => void;
  goldenGeyser: (origin: THREE.Vector3) => void;
  update: (dt: number, elapsed: number, blingLevel: number) => void;
}

export function createGoldRainSystem(mats: LuxuryMaterials): GoldRainController {
  const root = new THREE.Group();

  // =========================================================================
  // 1. INSTANCED 24K STAMPED "201" GOLD COINS (280 coins)
  // =========================================================================
  const COIN_COUNT = 280;
  const coinGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.048, 22);
  const coinInst = new THREE.InstancedMesh(coinGeo, mats.coinGold, COIN_COUNT);
  coinInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(coinInst);

  const coins: RigidParticle[] = [];
  for (let i = 0; i < COIN_COUNT; i++) {
    const isAmbient = i < 95;
    coins.push({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 20,
        isAmbient ? 1 + Math.random() * 12 : -50,
        (Math.random() - 0.5) * 18,
      ),
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.4,
        isAmbient ? -(0.8 + Math.random() * 1.4) : 0,
        (Math.random() - 0.5) * 0.4,
      ),
      rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      rotVel: new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4,
      ),
      scale: 0.75 + Math.random() * 0.55,
      active: isAmbient,
      bounces: 0,
      life: isAmbient ? 999 : 0,
      ambient: isAmbient,
    });
  }

  // =========================================================================
  // 2. INSTANCED TUMBLING 24K GOLD BULLION BARS (45 bars)
  // =========================================================================
  const BAR_COUNT = 45;
  const barGeo = new THREE.BoxGeometry(0.55, 0.2, 0.28);
  const barInst = new THREE.InstancedMesh(barGeo, mats.goldMirror, BAR_COUNT);
  barInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(barInst);

  const bars: RigidParticle[] = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    bars.push({
      pos: new THREE.Vector3(0, -50, 0),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(),
      rotVel: new THREE.Vector3(),
      scale: 0.75 + Math.random() * 0.4,
      active: false,
      bounces: 0,
      life: 0,
      ambient: false,
    });
  }

  // =========================================================================
  // 3. FLOATING LUXURY GOLD DUST & SPARKLE PARTICLES (360 particles)
  // =========================================================================
  const DUST_COUNT = 360;
  const dustGeo = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustSeeds = new Float32Array(DUST_COUNT);

  for (let i = 0; i < DUST_COUNT; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 26;
    dustPositions[i * 3 + 1] = Math.random() * 13;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    dustSeeds[i] = Math.random() * Math.PI * 2;
  }

  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    map: mats.sparkleTexture,
    color: 0xffe48a,
    size: 0.45,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  // =========================================================================
  // 4. INTERACTIVE TRIGGERS: MAKE IT RAIN & GOLDEN TOILET GEYSER
  // =========================================================================
  let coinCursor = 95;
  let barCursor = 0;

  const makeItRain = (intensity = 1) => {
    const coinsToSpawn = Math.min(140, Math.floor(95 * intensity));
    for (let k = 0; k < coinsToSpawn; k++) {
      const p = coins[coinCursor];
      coinCursor++;
      if (coinCursor >= COIN_COUNT) coinCursor = 95;

      p.active = true;
      p.ambient = false;
      p.bounces = 0;
      p.life = 7.5 + Math.random() * 3.5;
      p.pos.set(
        (Math.random() - 0.5) * 14,
        10.5 + Math.random() * 5.5,
        (Math.random() - 0.5) * 12,
      );
      p.vel.set(
        (Math.random() - 0.5) * 4.2,
        -(1.0 + Math.random() * 4.0),
        (Math.random() - 0.5) * 4.2,
      );
      p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      p.rotVel.set(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
      );
    }

    const barsToSpawn = Math.min(24, Math.floor(16 * intensity));
    for (let k = 0; k < barsToSpawn; k++) {
      const b = bars[barCursor];
      barCursor = (barCursor + 1) % BAR_COUNT;
      b.active = true;
      b.bounces = 0;
      b.life = 7.0 + Math.random() * 3.0;
      b.pos.set(
        (Math.random() - 0.5) * 11,
        11.2 + Math.random() * 4.0,
        (Math.random() - 0.5) * 10,
      );
      b.vel.set(
        (Math.random() - 0.5) * 3.0,
        -(2.0 + Math.random() * 3.0),
        (Math.random() - 0.5) * 3.0,
      );
      b.rotVel.set(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
      );
    }
  };

  /**
   * Fires a celebratory fountain of 24K gold coins straight out of the golden toilet bowl!
   */
  const goldenGeyser = (origin: THREE.Vector3) => {
    for (let k = 0; k < 85; k++) {
      const p = coins[coinCursor];
      coinCursor++;
      if (coinCursor >= COIN_COUNT) coinCursor = 95;

      const angle = Math.random() * Math.PI * 2;
      const spread = 0.8 + Math.random() * 2.8;
      p.active = true;
      p.ambient = false;
      p.bounces = 0;
      p.life = 6.5 + Math.random() * 2.5;
      p.pos.set(
        origin.x + (Math.random() - 0.5) * 0.25,
        origin.y + 0.15,
        origin.z + (Math.random() - 0.5) * 0.25,
      );
      p.vel.set(
        Math.cos(angle) * spread,
        7.0 + Math.random() * 5.8,
        Math.sin(angle) * spread,
      );
      p.rotVel.set(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 16,
      );
    }
  };

  // Reusable matrix helper
  const dummy = new THREE.Object3D();

  const updateParticleList = (
    list: RigidParticle[],
    inst: THREE.InstancedMesh,
    dt: number,
    gravity: number,
    floorY: number,
  ) => {
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (!p.active) {
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        continue;
      }

      if (p.ambient) {
        // Gentle opulent slow fall through the throne room
        p.pos.x += p.vel.x * dt;
        p.pos.y += p.vel.y * dt;
        p.pos.z += p.vel.z * dt;
        p.rot.x += p.rotVel.x * dt;
        p.rot.y += p.rotVel.y * dt;
        p.rot.z += p.rotVel.z * dt;

        if (p.pos.y < floorY) {
          p.pos.y = 12.2 + Math.random() * 2.5;
          p.pos.x = (Math.random() - 0.5) * 20;
          p.pos.z = (Math.random() - 0.5) * 18;
        }
      } else {
        // Physics burst with bouncy marble floor collisions!
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
        } else {
          p.vel.y -= gravity * dt;
          p.pos.addScaledVector(p.vel, dt);
          p.rot.x += p.rotVel.x * dt;
          p.rot.y += p.rotVel.y * dt;
          p.rot.z += p.rotVel.z * dt;

          if (p.pos.y < floorY) {
            p.pos.y = floorY;
            if (Math.abs(p.vel.y) > 0.7 && p.bounces < 4) {
              p.vel.y = -p.vel.y * 0.48;
              p.vel.x *= 0.76;
              p.vel.z *= 0.76;
              p.rotVel.multiplyScalar(0.68);
              p.bounces++;
            } else {
              p.vel.set(0, 0, 0);
              p.rotVel.set(0, 0, 0);
              // Lie flat on marble floor
              p.rot.x += (0 - p.rot.x) * Math.min(1, dt * 8);
              p.rot.z += (0 - p.rot.z) * Math.min(1, dt * 8);
            }
          }
        }
      }

      const fadeScale = !p.ambient && p.life < 1.2 ? Math.max(0.001, p.life / 1.2) : 1;
      dummy.position.copy(p.pos);
      dummy.rotation.copy(p.rot);
      dummy.scale.setScalar(p.scale * fadeScale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  const update = (dt: number, elapsed: number, blingLevel: number) => {
    const safeDt = Math.min(dt, 0.05);
    updateParticleList(coins, coinInst, safeDt, 13.5, 0.06);
    updateParticleList(bars, barInst, safeDt, 16.0, 0.13);

    // Drift gold dust particles softly upward & shimmer
    const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < DUST_COUNT; i++) {
      let y = posAttr.getY(i) + safeDt * (0.22 + blingLevel * 0.35);
      if (y > 13.2) y = 0.2;
      const x = posAttr.getX(i) + Math.sin(elapsed * 0.8 + dustSeeds[i]) * safeDt * 0.16;
      posAttr.setXYZ(i, x, y, posAttr.getZ(i));
    }
    posAttr.needsUpdate = true;
    dustMat.size = 0.35 + blingLevel * 0.42;
    dustMat.opacity = 0.6 + Math.sin(elapsed * 2.5) * 0.15;
  };

  return {
    group: root,
    makeItRain,
    goldenGeyser,
    update,
  };
}
