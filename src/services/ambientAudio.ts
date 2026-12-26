import type { SoundscapeMode } from '../domain/types';
// Bundled public-domain field recordings for the "Forest (recorded)" soundscape.
// See CREDITS.md for sources, licenses, and SHA-256 inventory.
import forestShrineUrl from '../assets/audio/forest-shrine.ogg';
import forestWrenUrl from '../assets/audio/forest-wren.ogg';

export type SoundscapeDynamics = 'focus' | 'closing' | 'flow';

export const SOUNDSCAPE_ORDER: SoundscapeMode[] = [
  'off',
  'forest',
  'rain_light',
  'rain_heavy',
  'rain_storm',
  'brown',
  'ocean',
];

/**
 * Pure Web Audio API reactive generative soundscape engine.
 * Synthesizes 3 rain textures (light, heavy, rain & distant thunder),
 * brown noise and ocean waves — 100% offline.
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
      case 'ocean':
      default:
        return dynamics === 'closing' ? 1800 : dynamics === 'flow' ? 900 : 1300;
    }
  }

  private getBaseScale(mode: SoundscapeMode): number {
    if (mode === 'ocean') return 0.34;
    if (mode === 'forest') return 0.7;
    if (mode === 'rain_light') return 0.24;
    if (mode === 'rain_heavy' || mode === 'rain_storm') return 0.3;
    return 0.28;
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
      lowpass.frequency.setValueAtTime(450 + Math.random() * 250, ctx.currentTime);
      lowpass.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 4);

      const env = ctx.createGain();
      const now = ctx.currentTime;
      const attack = 0.15 + Math.random() * 0.35;
      const decay = 3.8 + Math.random() * 1.8;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(1.6, now + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);

      src.connect(lowpass);
      lowpass.connect(env);
      env.connect(destination);

      src.start(now);
      src.stop(now + attack + decay + 0.2);

      const nextMs = 9_000 + Math.random() * 9_000;
      const timerId = window.setTimeout(triggerRumble, nextMs);
      this.activeTimers.push(timerId);
    };

    const first = window.setTimeout(triggerRumble, 2000);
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

    if (mode === 'forest') {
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
    } else if (mode === 'brown') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, mode);
      source.loop = true;
      source.connect(filter);
      source.start();
      nodes.push(source);
      this.currentMode = mode;
      this.isPlaying = true;
    } else if (mode === 'ocean') {
      // Deep swell and lighter foam, each rising and falling every 9 to 13 seconds.
      for (const [color, level, period] of [['brown', 0.6, 11], ['pink', 0.3, 9]] as const) {
        const source = ctx.createBufferSource();
        source.buffer = this.createNoiseBuffer(ctx, color);
        source.loop = true;
        const swell = ctx.createGain();
        swell.gain.setValueAtTime(level, ctx.currentTime);
        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(1 / period, ctx.currentTime);
        const depth = ctx.createGain();
        depth.gain.setValueAtTime(level * 0.8, ctx.currentTime);
        lfo.connect(depth);
        depth.connect(swell.gain);
        source.connect(swell);
        swell.connect(filter);
        source.start();
        lfo.start();
        nodes.push(source, lfo, depth, swell);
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
