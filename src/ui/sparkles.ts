interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  rotation: number;
  rotSpeed: number;
  hue: number;
  isStar: boolean;
}

export class GoldSparkleCursor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sparkles: Sparkle[] = [];
  private blingMultiplier = 1.0;
  private lastX = -100;
  private lastY = -100;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'sparkle-overlay';
    this.canvas.style.cssText =
      'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:85;';
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    this.resize();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => this.onMove(e.clientX, e.clientY), {
      passive: true,
    });
    window.addEventListener('pointerdown', (e) => this.burst(e.clientX, e.clientY, 16), {
      passive: true,
    });
  }

  public setBlingLevel(level: number): void {
    this.blingMultiplier = 0.5 + level * 1.4;
  }

  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private onMove(x: number, y: number): void {
    const dist = Math.hypot(x - this.lastX, y - this.lastY);
    if (dist < 6) return;
    this.lastX = x;
    this.lastY = y;

    const count = Math.max(1, Math.round(1.6 * this.blingMultiplier));
    for (let i = 0; i < count; i++) {
      this.spawn(
        x + (Math.random() - 0.5) * 14,
        y + (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 32,
        12 + Math.random() * 34,
        4 + Math.random() * 8 * Math.min(1.4, this.blingMultiplier),
        Math.random() > 0.3,
      );
    }
  }

  public burst(x: number, y: number, count = 20): void {
    const total = Math.round(count * Math.min(1.8, this.blingMultiplier));
    for (let i = 0; i < total; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.spawn(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd - 30,
        5 + Math.random() * 11,
        Math.random() > 0.25,
      );
    }
  }

  private spawn(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    isStar: boolean,
  ): void {
    if (this.sparkles.length > 260) {
      this.sparkles.shift();
    }
    this.sparkles.push({
      x,
      y,
      vx,
      vy,
      size,
      alpha: 1,
      decay: 0.9 + Math.random() * 0.95,
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 5,
      hue: 40 + Math.random() * 14,
      isStar,
    });
  }

  public update(dt: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.alpha -= s.decay * dt;
      if (s.alpha <= 0) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 45 * dt;
      s.rotation += s.rotSpeed * dt;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rotation);
      ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha));

      if (s.isStar) {
        // 4-point blinding diamond flare star
        const r = s.size;
        ctx.fillStyle = `hsl(${s.hue}, 100%, 78%)`;
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
        ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
        ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
        ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = `hsl(${s.hue}, 100%, 66%)`;
        ctx.beginPath();
        ctx.arc(0, 0, s.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
