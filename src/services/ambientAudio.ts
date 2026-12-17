import type { SoundscapeMode } from '../domain/types';
// Bundled public-domain field recordings for the "Forest (recorded)" soundscape.
// See CREDITS.md for sources, licenses, and SHA-256 inventory.
import forestShrineUrl from '../assets/audio/forest-shrine.ogg';
import forestWrenUrl from '../assets/audio/forest-wren.ogg';

export type SoundscapeDynamics = 'focus' | 'closing' | 'flow';

export const SOUNDSCAPE_ORDER: SoundscapeMode[] = [
  'off',
  'birds',
  'forest',
  'rain_light',
  'rain_heavy',
  'rain_storm',
  'brown',
  'pink',
  'drone',
];

/**
 * Pure Web Audio API reactive generative soundscape engine.
 * Synthesizes 3 rain textures (light, heavy, rain & distant thunder),
 * brown/pink noise, and a calm harmonic pad — 100% offline.
 * Subtly modulates filter warmth during the final 2 minutes of focus and Flow Overtime.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];
  private currentMode: SoundscapeMode = 'off';
  private isPlaying = false;
  private targetVolume = 0.35;
  private recordedBuffers: Partial<Record<'shrine' | 'wren', AudioBuffer>> = {};

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(
    ctx: AudioContext,
    type: 'brown' | 'pink' | 'white',
  ): AudioBuffer {
    const durationSec = 4;
    const length = ctx.sampleRate * durationSec;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      if (type === 'white') {
        for (let i = 0; i < length; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.35;
        }
      } else if (type === 'brown') {
        let lastOut = 0.0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.8;
        }
      } else {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
          b6 = white * 0.115926;
        }
      }
    }
    return buffer;
  }

  private getTargetFilterFreq(
    mode: SoundscapeMode,
    dynamics: SoundscapeDynamics,
  ): number {
    switch (mode) {
      case 'birds':
        return dynamics === 'closing' ? 1600 : dynamics === 'flow' ? 950 : 1200;
      case 'forest':
        return dynamics === 'closing' ? 3600 : dynamics === 'flow' ? 1600 : 2600;
      case 'rain_light':
        return dynamics === 'closing' ? 3200 : dynamics === 'flow' ? 1900 : 2400;
      case 'rain_heavy':
        return dynamics === 'closing' ? 2300 : dynamics === 'flow' ? 1300 : 1750;
      case 'rain_storm':
        return dynamics === 'closing' ? 1900 : dynamics === 'flow' ? 1050 : 1450;
      case 'brown':
        return dynamics === 'closing' ? 820 : dynamics === 'flow' ? 420 : 560;
      case 'pink':
        return dynamics === 'closing' ? 1350 : dynamics === 'flow' ? 720 : 950;
      case 'drone':
      default:
        return dynamics === 'closing' ? 680 : dynamics === 'flow' ? 380 : 480;
    }
  }

  private getBaseScale(mode: SoundscapeMode): number {
    if (mode === 'drone') return 0.12;
    if (mode === 'birds') return 0.16;
    if (mode === 'forest') return 0.7;
    if (mode === 'rain_light') return 0.24;
    if (mode === 'rain_heavy' || mode === 'rain_storm') return 0.3;
    return 0.28;
  }

  /**
   * Synthesizes warm, organic, flute-like forest birdsong (European Blackbird,
   * Wood Thrush, and soft distant Wood Pigeon) using curved syrinx pitch contours
   * (setValueCurveAtTime), gentle harmonic warmth, and soft canopy reverb —
   * avoiding harsh electronic beeps.
   */
  private scheduleBirdsong(ctx: AudioContext, destination: AudioNode): void {
    // Soft two-tap forest canopy reverb
    const delayL = ctx.createDelay(0.6);
    delayL.delayTime.setValueAtTime(0.19, ctx.currentTime);
    const delayR = ctx.createDelay(0.6);
    delayR.delayTime.setValueAtTime(0.31, ctx.currentTime);

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.setValueAtTime(2100, ctx.currentTime);

    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(0.22, ctx.currentTime);

    delayL.connect(reverbFilter);
    delayR.connect(reverbFilter);
    reverbFilter.connect(reverbGain);
    reverbGain.connect(destination);
    this.activeNodes.push(delayL, delayR, reverbFilter, reverbGain);

    const createVoiceBus = (now: number, distance: number): AudioNode => {
      const formant = ctx.createBiquadFilter();
      formant.type = 'lowpass';
      formant.frequency.setValueAtTime(3200 - distance * 1500, now);
      formant.Q.setValueAtTime(0.5, now);

      const distGain = ctx.createGain();
      distGain.gain.setValueAtTime(0.9 - distance * 0.52, now);

      const panner =
        typeof ctx.createStereoPanner === 'function'
          ? ctx.createStereoPanner()
          : null;

      formant.connect(distGain);
      if (panner) {
        panner.pan.setValueAtTime((Math.random() - 0.5) * 1.5, now);
        distGain.connect(panner);
        panner.connect(destination);
        panner.connect(delayL);
        panner.connect(delayR);
      } else {
        distGain.connect(destination);
        distGain.connect(delayL);
      }
      return formant;
    };

    /** Plays a single smooth flute-like syrinx syllable using a parabolic pitch curve */
    const playSyrinxNote = (
      startTime: number,
      duration: number,
      fStart: number,
      fPeak: number,
      fEnd: number,
      peakGain: number,
      target: AudioNode,
    ) => {
      const steps = 16;
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        // Smooth quadratic Bezier pitch contour (natural syrinx glide)
        const freq =
          (1 - u) * (1 - u) * fStart +
          2 * (1 - u) * u * fPeak +
          u * u * fEnd;
        curve[i] = Math.max(180, freq);
      }

      // Fundamental sine (warm flute tone)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueCurveAtTime(curve, startTime, duration);

      // Subtle 2nd harmonic (-18dB) for organic vocal body
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      const harmCurve = curve.map((v) => v * 2);
      osc2.frequency.setValueCurveAtTime(harmCurve, startTime, duration);
      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.12, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(peakGain, startTime + duration * 0.28);
      env.gain.exponentialRampToValueAtTime(peakGain * 0.72, startTime + duration * 0.68);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(env);
      osc2.connect(harmGain);
      harmGain.connect(env);
      env.connect(target);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.03);
      osc2.stop(startTime + duration + 0.03);
    };

    // 1. European Blackbird: warm, lyrical flute-like 3–4 note melody (1.4–2.3 kHz)
    const playBlackbirdPhrase = (now: number, target: AudioNode) => {
      const root = 1480 + Math.random() * 380;
      const motifs = [
        [
          { d: 0.22, s: 1.0, p: 1.16, e: 1.12, gap: 0.06 },
          { d: 0.18, s: 1.25, p: 1.32, e: 1.18, gap: 0.07 },
          { d: 0.30, s: 1.05, p: 1.14, e: 0.96, gap: 0.0 },
        ],
        [
          { d: 0.19, s: 0.95, p: 1.12, e: 1.08, gap: 0.05 },
          { d: 0.16, s: 1.18, p: 1.28, e: 1.22, gap: 0.06 },
          { d: 0.24, s: 1.34, p: 1.26, e: 1.04, gap: 0.06 },
          { d: 0.26, s: 1.02, p: 1.08, e: 0.92, gap: 0.0 },
        ],
      ];
      const phrase = motifs[Math.floor(Math.random() * motifs.length)];
      let offset = 0;
      for (const n of phrase) {
        playSyrinxNote(
          now + offset,
          n.d,
          root * n.s,
          root * n.p,
          root * n.e,
          0.026,
          target,
        );
        offset += n.d + n.gap;
      }
    };

    // 2. Wood Thrush: serene 3-note "ee-oh-lay" harmonic cadence
    const playWoodThrush = (now: number, target: AudioNode) => {
      const root = 1650 + Math.random() * 280;
      playSyrinxNote(now, 0.14, root * 0.9, root * 1.02, root * 0.98, 0.02, target);
      playSyrinxNote(now + 0.19, 0.22, root * 1.18, root * 1.24, root * 1.12, 0.025, target);
      playSyrinxNote(now + 0.45, 0.28, root * 1.36, root * 1.48, root * 1.30, 0.022, target);
    };

    // 3. Soft Forest Warbler: gentle airy two-syllable glide
    const playSoftWarbler = (now: number, target: AudioNode) => {
      const root = 2050 + Math.random() * 360;
      playSyrinxNote(now, 0.13, root * 0.92, root * 1.12, root * 1.04, 0.018, target);
      playSyrinxNote(now + 0.18, 0.19, root * 1.08, root * 1.16, root * 0.88, 0.02, target);
    };

    // 4. Distant Wood Pigeon / Dove: soft warm 4-pulse coo (460–540 Hz)
    const playWoodPigeon = (now: number, target: AudioNode) => {
      const base = 480 + Math.random() * 55;
      const pattern = [
        { t: 0.0, d: 0.26, m: 1.0 },
        { t: 0.34, d: 0.34, m: 1.14 },
        { t: 0.74, d: 0.18, m: 1.04 },
        { t: 0.98, d: 0.24, m: 0.95 },
      ];
      for (const p of pattern) {
        playSyrinxNote(
          now + p.t,
          p.d,
          base * p.m * 0.96,
          base * p.m,
          base * p.m * 0.93,
          0.02,
          target,
        );
      }
    };

    const triggerBird = () => {
      if (!this.isPlaying || this.currentMode !== 'birds') return;
      const now = ctx.currentTime;
      const distance = 0.15 + Math.random() * 0.65;
      const target = createVoiceBus(now, distance);
      const roll = Math.random();

      if (roll < 0.38) {
        playBlackbirdPhrase(now, target);
      } else if (roll < 0.65) {
        playWoodThrush(now, target);
      } else if (roll < 0.85) {
        playSoftWarbler(now, target);
      } else {
        playWoodPigeon(now, target);
      }

      const nextMs = 2400 + Math.random() * 4400;
      const timerId = window.setTimeout(triggerBird, nextMs);
      this.activeTimers.push(timerId);
    };

    const initial = window.setTimeout(triggerBird, 550);
    this.activeTimers.push(initial);
  }

  private scheduleLightDroplets(ctx: AudioContext, destination: AudioNode): void {
    const triggerDrop = () => {
      if (!this.isPlaying || this.currentMode !== 'rain_light') return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const baseFreq = 900 + Math.random() * 1400;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025 + Math.random() * 0.02, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(destination);
      osc.start(now);
      osc.stop(now + 0.07);

      const nextMs = 180 + Math.random() * 650;
      const timerId = window.setTimeout(triggerDrop, nextMs);
      this.activeTimers.push(timerId);
    };

    const initial = window.setTimeout(triggerDrop, 400);
    this.activeTimers.push(initial);
  }

  private scheduleDistantThunder(
    ctx: AudioContext,
    destination: AudioNode,
    brownBuffer: AudioBuffer,
  ): void {
    const triggerRumble = () => {
      if (!this.isPlaying || this.currentMode !== 'rain_storm') return;

      const src = ctx.createBufferSource();
      src.buffer = brownBuffer;
      src.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(110 + Math.random() * 55, ctx.currentTime);

      const env = ctx.createGain();
      const now = ctx.currentTime;
      const attack = 1.4 + Math.random() * 0.8;
      const decay = 3.8 + Math.random() * 1.8;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.22, now + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);

      src.connect(lowpass);
      lowpass.connect(env);
      env.connect(destination);

      src.start(now);
      src.stop(now + attack + decay + 0.2);

      const nextMs = 14_000 + Math.random() * 12_000;
      const timerId = window.setTimeout(triggerRumble, nextMs);
      this.activeTimers.push(timerId);
    };

    const first = window.setTimeout(triggerRumble, 4500);
    this.activeTimers.push(first);
  }

  private clearTimers(): void {
    for (const id of this.activeTimers) {
      window.clearTimeout(id);
    }
    this.activeTimers = [];
  }

  private stopSourcesNow(): void {
    this.clearTimers();
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped
      }
    }
    this.activeNodes = [];
    this.filter?.disconnect();
    this.masterGain?.disconnect();
    this.filter = null;
    this.masterGain = null;
    this.isPlaying = false;
  }

  start(mode: SoundscapeMode, volume: number, dynamics: SoundscapeDynamics = 'focus'): void {
    this.targetVolume = Math.max(0, Math.min(1, volume));

    if (mode === 'off') {
      this.stop();
      this.currentMode = 'off';
      return;
    }

    if (this.isPlaying && this.currentMode === mode) {
      this.update(this.targetVolume, dynamics);
      return;
    }

    this.stopSourcesNow();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      this.getTargetFilterFreq(mode, dynamics),
      ctx.currentTime,
    );
    filter.Q.setValueAtTime(0.65, ctx.currentTime);

    const masterGain = ctx.createGain();
    const baseScale = this.getBaseScale(mode);
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, this.targetVolume * baseScale),
      ctx.currentTime + 0.9,
    );

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    const nodes: AudioNode[] = [];

    if (mode === 'birds') {
      // Soft forest breeze bed
      const breezeFilter = ctx.createBiquadFilter();
      breezeFilter.type = 'bandpass';
      breezeFilter.frequency.setValueAtTime(650, ctx.currentTime);
      breezeFilter.Q.setValueAtTime(0.6, ctx.currentTime);
      breezeFilter.connect(filter);

      const breezeGain = ctx.createGain();
      breezeGain.gain.setValueAtTime(0.35, ctx.currentTime);
      breezeGain.connect(breezeFilter);

      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;
      src.connect(breezeGain);
      src.start();
      nodes.push(src, breezeGain, breezeFilter);

      this.currentMode = mode;
      this.isPlaying = true;
      this.scheduleBirdsong(ctx, masterGain);
    } else if (mode === 'forest') {
      // Real public-domain field recordings, decoded & looped asynchronously.
      this.currentMode = mode;
      this.isPlaying = true;
      void this.scheduleForestRecorded(ctx, filter);
    } else if (mode === 'rain_light') {
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(420, ctx.currentTime);
      highpass.connect(filter);

      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;
      src.connect(highpass);
      src.start();
      nodes.push(src, highpass);

      this.currentMode = mode;
      this.isPlaying = true;
      this.scheduleLightDroplets(ctx, masterGain);
    } else if (mode === 'rain_heavy' || mode === 'rain_storm') {
      // Layer 1: Mid-high rainfall wash (pink noise)
      const showerFilter = ctx.createBiquadFilter();
      showerFilter.type = 'bandpass';
      showerFilter.frequency.setValueAtTime(1100, ctx.currentTime);
      showerFilter.Q.setValueAtTime(0.45, ctx.currentTime);
      showerFilter.connect(filter);

      const showerSrc = ctx.createBufferSource();
      showerSrc.buffer = this.createNoiseBuffer(ctx, 'pink');
      showerSrc.loop = true;
      showerSrc.connect(showerFilter);
      showerSrc.start();

      // Layer 2: Deep downpour rumble (brown noise)
      const downpourGain = ctx.createGain();
      downpourGain.gain.setValueAtTime(0.45, ctx.currentTime);
      downpourGain.connect(filter);

      const brownBuf = this.createNoiseBuffer(ctx, 'brown');
      const downpourSrc = ctx.createBufferSource();
      downpourSrc.buffer = brownBuf;
      downpourSrc.loop = true;
      downpourSrc.connect(downpourGain);
      downpourSrc.start();

      nodes.push(showerSrc, showerFilter, downpourSrc, downpourGain);
      this.currentMode = mode;
      this.isPlaying = true;

      if (mode === 'rain_storm') {
        this.scheduleDistantThunder(ctx, masterGain, brownBuf);
      }
    } else if (mode === 'brown' || mode === 'pink') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, mode);
      source.loop = true;
      source.connect(filter);
      source.start();
      nodes.push(source);
      this.currentMode = mode;
      this.isPlaying = true;
    } else if (mode === 'drone') {
      const freqs = [130.81, 196.0, 261.63];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 6, ctx.currentTime);
        osc.connect(filter);
        osc.start();
        nodes.push(osc);
      }
      this.currentMode = mode;
      this.isPlaying = true;
    }

    this.filter = filter;
    this.masterGain = masterGain;
    this.activeNodes = nodes;
  }

  /** Fetches and decodes a bundled recording once, then caches the AudioBuffer. */
  private async loadRecordedBuffer(
    ctx: AudioContext,
    key: 'shrine' | 'wren',
    url: string,
  ): Promise<AudioBuffer | null> {
    const cached = this.recordedBuffers[key];
    if (cached) return cached;
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      this.recordedBuffers[key] = decoded;
      return decoded;
    } catch {
      return null;
    }
  }

  /**
   * "Forest (recorded)" soundscape: a continuous public-domain ambient-birdsong
   * bed with an occasional, randomly-panned Eurasian Wren accent. Decoding is
   * async, so it guards against the user switching modes mid-load.
   */
  private async scheduleForestRecorded(
    ctx: AudioContext,
    destination: AudioNode,
  ): Promise<void> {
    const [shrine, wren] = await Promise.all([
      this.loadRecordedBuffer(ctx, 'shrine', forestShrineUrl),
      this.loadRecordedBuffer(ctx, 'wren', forestWrenUrl),
    ]);

    // The user may have changed soundscape (or stopped) during decoding.
    if (!this.isPlaying || this.currentMode !== 'forest') return;

    if (shrine) {
      const bedGain = ctx.createGain();
      bedGain.gain.setValueAtTime(0.9, ctx.currentTime);
      bedGain.connect(destination);
      const bed = ctx.createBufferSource();
      bed.buffer = shrine;
      bed.loop = true;
      bed.connect(bedGain);
      bed.start();
      // Long-lived loop: tracked so stop() tears it down.
      this.activeNodes.push(bed, bedGain);
    }

    if (wren) {
      const triggerWren = () => {
        if (!this.isPlaying || this.currentMode !== 'forest') return;
        const now = ctx.currentTime;
        const accentGain = ctx.createGain();
        accentGain.gain.setValueAtTime(0.0001, now);
        accentGain.gain.linearRampToValueAtTime(0.5, now + 0.12);

        const src = ctx.createBufferSource();
        src.buffer = wren;

        // Gentle random stereo placement when supported.
        if (typeof ctx.createStereoPanner === 'function') {
          const panner = ctx.createStereoPanner();
          panner.pan.setValueAtTime(Math.random() * 1.4 - 0.7, now);
          src.connect(accentGain);
          accentGain.connect(panner);
          panner.connect(destination);
        } else {
          src.connect(accentGain);
          accentGain.connect(destination);
        }
        src.start();
        // One-shots self-stop at buffer end; muted by the master fade on stop().

        const nextMs = 11000 + Math.random() * 16000;
        const timerId = window.setTimeout(triggerWren, nextMs);
        this.activeTimers.push(timerId);
      };
      const initial = window.setTimeout(triggerWren, 1500 + Math.random() * 3000);
      this.activeTimers.push(initial);
    }
  }

  update(volume: number, dynamics: SoundscapeDynamics): void {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (!this.isPlaying || !this.ctx || !this.filter || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const baseScale = this.getBaseScale(this.currentMode);
    const closingBoost = dynamics === 'closing' ? 0.85 : 1.0;

    this.masterGain.gain.setTargetAtTime(
      Math.max(0.0005, this.targetVolume * baseScale * closingBoost),
      now,
      0.35,
    );

    this.filter.frequency.setTargetAtTime(
      this.getTargetFilterFreq(this.currentMode, dynamics),
      now,
      1.2,
    );
  }

  stop(): void {
    this.clearTimers();
    if (!this.isPlaying || !this.ctx || !this.masterGain) {
      this.stopSourcesNow();
      return;
    }
    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.22);
    } catch {
      // ignore
    }
    window.setTimeout(() => {
      this.stopSourcesNow();
    }, 450);
  }
}

export const ambientAudio = new AmbientAudioEngine();
