import * as THREE from 'three';
import { PALACE_RADIUS, WING_ZONES } from '../games/types';

export class PalaceMinimap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  public render(carPos: THREE.Vector3, heading: number, activeZoneId: string | null): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = w * 0.45;
    const scale = radius / PALACE_RADIUS;

    ctx.clearRect(0, 0, w, h);

    // Dark obsidian marble radar disc
    const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    bg.addColorStop(0, '#241305');
    bg.addColorStop(0.75, '#120803');
    bg.addColorStop(1, '#080301');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Gold perimeter border & concentric rings
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(242, 201, 76, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 15.8 * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Crimson carpet boulevards to all 4 wings
    for (const z of WING_ZONES) {
      ctx.strokeStyle = 'rgba(180, 16, 40, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + z.padPosition.x * scale, cy + z.padPosition.z * scale);
      ctx.stroke();
    }

    // Center Rotunda dot ("201")
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // 4 Minigame Wing markers
    for (const z of WING_ZONES) {
      const zx = cx + z.position.x * scale;
      const zy = cy + z.position.z * scale;
      const isHot = activeZoneId === z.id;

      ctx.fillStyle = isHot ? '#fff3a8' : 'rgba(242, 201, 76, 0.28)';
      ctx.strokeStyle = isHot ? '#ffffff' : '#f2c94c';
      ctx.lineWidth = isHot ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(zx, zy, isHot ? 11 : 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(z.icon, zx, zy + 0.5);
    }

    // Player's 24K Gold Rolls-Phantom directional arrow!
    const px = cx + carPos.x * scale;
    const py = cy + carPos.z * scale;
    ctx.save();
    ctx.translate(px, py);
    // In canvas, +Y is down (+Z in 3D), +X is right (+X in 3D), heading 0 faces +Z!
    ctx.rotate(-heading + Math.PI);
    ctx.fillStyle = '#fff5b8';
    ctx.strokeStyle = '#ff9d00';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5.5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
