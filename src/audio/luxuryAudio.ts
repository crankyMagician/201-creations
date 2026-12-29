/**
 * 100% Web Audio API synthesized tacky luxury penthouse soundtrack & oligarch SFX.
 * Starts muted until explicitly enabled by user interaction.
 */
export class LuxuryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicEnabled = false;
  private sfxEnabled = true;
  private loopInterval: number | null = null;
  private chordStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMusicPlaying(): boolean {
    return this.musicEnabled;
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.musicEnabled) return;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.playLoungeBar();
    this.loopInterval = window.setInterval(() => {
      if (this.musicEnabled) this.playLoungeBar();
    }, 3200);
  }

  public stopMusic(): void {
    this.musicEnabled = false;
    if (this.loopInterval !== null) {
      clearInterval(this.loopInterval);
      this.loopInterval = null;
    }
  }

  public toggleMusic(): boolean {
    if (this.musicEnabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.musicEnabled;
  }

  /**
   * Plays one bar of ultra-cheesy Mafioso / Dubai Penthouse velvet-lounge chord + harp glitter.
   */
  private playLoungeBar(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Dramatic Godfather-meets-Dubai-lobby minor-9 luxury progression
    const chords = [
      [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
      [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
      [196.0, 233.08, 293.66, 349.23, 440.0],  // Gm9
      [110.0, 164.81, 207.65, 261.63, 329.63], // A7(b9/#9) dramatic resolve
    ];

    const notes = chords[this.chordStep % chords.length];
    this.chordStep++;

    // Lush warm velvet synth pad
    notes.forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 3.0);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 3.15);
    });

    // Cheesy golden harp arpeggio sparkle over the chord
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.22 + 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 1.1);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  /**
   * Cascading metallic 24K gold coin clinks!
   */
  public playCoinShower(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    for (let i = 0; i < 14; i++) {
      const t = now + i * 0.055 + Math.random() * 0.03;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      const base = 1850 + Math.random() * 1400;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(base * 1.498, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.28);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + 0.3);
      osc2.stop(t + 0.3);
    }
  }

  /**
   * Royal Golden Toilet Flush: regal brass fanfare + swirling golden vortex whoosh + harp shimmer!
   */
  public playToiletFlush(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Swirling water vortex (bandpass-swept white noise)
    const bufferSize = ctx.sampleRate * 2.4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.9);
    filter.frequency.exponentialRampToValueAtTime(220, now + 2.3);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.35);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 2.35);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 2.4);

    // 2. Absurd royal fanfare arpeggio over the flush
    const fanfare = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    fanfare.forEach((freq, i) => {
      const t = now + 0.18 + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2600, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.75);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  /**
   * Champagne cork POP + celebratory sparkle chord!
   */
  public playChampagnePop(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Cork pop pitch drop
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(520, now);
    popOsc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
    popGain.gain.setValueAtTime(0.35, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    popOsc.connect(popGain);
    popGain.connect(this.masterGain);
    popOsc.start(now);
    popOsc.stop(now + 0.12);

    // Effervescent fizz
    const fizzLen = Math.floor(ctx.sampleRate * 0.85);
    const buf = ctx.createBuffer(1, fizzLen, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < fizzLen; i++) ch[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 4200;
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(0.14, now + 0.05);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    src.connect(hp);
    hp.connect(fg);
    fg.connect(this.masterGain);
    src.start(now + 0.05);

    // Triumphant major 9 sparkle chime
    [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((freq, idx) => {
      const t = now + 0.12 + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.1);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  /**
   * Absurd 24K Mafioso / Rolls-Royce Palace Car Horn!
   */
  public playCarHorn(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    // Dramatic Godfather-ish 4-note brass horn blast
    const notes = [
      { f: 392.0, t: 0, d: 0.14 },
      { f: 523.25, t: 0.15, d: 0.14 },
      { f: 622.25, t: 0.3, d: 0.14 },
      { f: 587.33, t: 0.45, d: 0.38 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      osc2.frequency.setValueAtTime(n.f * 1.005, now + n.t);
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.11, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + n.t);
      osc2.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
      osc2.stop(now + n.t + n.d + 0.02);
    }
  }

  /**
   * 24K Midas Laser Zap + Gold Transmutation Chime
   */
  public playLaserZap(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.18);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);

    // Metallic gold shimmer ping
    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2400 + Math.random() * 500, now + 0.04);
    pg.gain.setValueAtTime(0.08, now + 0.04);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    ping.connect(pg);
    pg.connect(this.masterGain);
    ping.start(now + 0.04);
    ping.stop(now + 0.36);
  }

  /**
   * Bright rewarding coin/combo chime (pitch scales with streak!)
   */
  public playPickupChime(combo = 1): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const base = Math.min(1800, 620 + combo * 75);

    [base, base * 1.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      g.gain.setValueAtTime(0.001, now + i * 0.055);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.055 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.055 + 0.28);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.3);
    });
  }

  /**
   * Tacky bad-hit buzz (hitting peasant porcelain or IRS audit!)
   */
  public playBadHit(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(78, now + 0.32);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  /**
   * Heavy bullion thud + sparkle for Burj 201 Stacker
   */
  public playStackDrop(perfect: boolean, height: number): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    tg.gain.setValueAtTime(0.22, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(tg);
    tg.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.18);

    if (perfect) {
      const f = 523.25 * Math.pow(1.06, Math.min(18, height));
      [f, f * 1.25, f * 1.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        g.gain.setValueAtTime(0.09, now + idx * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.45);
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.48);
      });
    }
  }
}
