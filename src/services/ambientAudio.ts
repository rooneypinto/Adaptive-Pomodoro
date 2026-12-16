import type { SoundscapeMode } from '../domain/types';

export type SoundscapeDynamics = 'focus' | 'closing' | 'flow';

export const SOUNDSCAPE_ORDER: SoundscapeMode[] = [
  'off',
  'birds',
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
    if (mode === 'rain_light') return 0.24;
    if (mode === 'rain_heavy' || mode === 'rain_storm') return 0.3;
    return 0.28;
  }

  /**
   * Synthesizes a dynamic, multi-species forest dawn chorus with stereo depth,
   * gentle canopy echo, and 4 distinct organic vocalization archetypes:
   * 1) FM Songbird Trill  2) Two-Tone Forest Whistle  3) Melodic Thrush Phrase  4) Soft Distant Dove
   */
  private scheduleBirdsong(ctx: AudioContext, destination: AudioNode): void {
    // Subtle canopy delay for airy natural forest acoustics
    const delay = ctx.createDelay(0.5);
    delay.delayTime.setValueAtTime(0.24, ctx.currentTime);
    const delayGain = ctx.createGain();
    delayGain.gain.setValueAtTime(0.18, ctx.currentTime);
    delay.connect(delayGain);
    delayGain.connect(destination);
    this.activeNodes.push(delay, delayGain);

    const createVoiceBus = (now: number, distance: number): AudioNode => {
      const distFilter = ctx.createBiquadFilter();
      distFilter.type = 'lowpass';
      // Farther birds have softer high frequencies
      distFilter.frequency.setValueAtTime(4800 - distance * 2400, now);

      const distGain = ctx.createGain();
      distGain.gain.setValueAtTime(1 - distance * 0.55, now);

      const panner =
        typeof ctx.createStereoPanner === 'function'
          ? ctx.createStereoPanner()
          : null;
      if (panner) {
        panner.pan.setValueAtTime((Math.random() - 0.5) * 1.65, now);
        distFilter.connect(distGain);
        distGain.connect(panner);
        panner.connect(destination);
        panner.connect(delay);
      } else {
        distFilter.connect(distGain);
        distGain.connect(destination);
        distGain.connect(delay);
      }
      return distFilter;
    };

    const playSongbirdTrill = (now: number, target: AudioNode) => {
      const carrier = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      const dur = 0.28 + Math.random() * 0.22;
      const base = 2700 + Math.random() * 1100;

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(base, now);
      carrier.frequency.exponentialRampToValueAtTime(base * 1.12, now + dur * 0.6);
      carrier.frequency.exponentialRampToValueAtTime(base * 0.94, now + dur);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(22 + Math.random() * 14, now);
      lfoGain.gain.setValueAtTime(140 + Math.random() * 110, now);
      lfo.connect(lfoGain);
      lfoGain.connect(carrier.frequency);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      carrier.connect(gain);
      gain.connect(target);
      carrier.start(now);
      lfo.start(now);
      carrier.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);
    };

    const playForestWhistle = (now: number, target: AudioNode) => {
      const base = 2400 + Math.random() * 900;
      const notes = [
        { f0: base * 1.18, f1: base * 1.15, dur: 0.14, gap: 0.07 },
        { f0: base * 0.92, f1: base * 0.88, dur: 0.22, gap: 0.0 },
      ];
      let offset = 0;
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + offset;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f0, t0);
        osc.frequency.exponentialRampToValueAtTime(n.f1, t0 + n.dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.034, t0 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);
        osc.connect(gain);
        gain.connect(target);
        osc.start(t0);
        osc.stop(t0 + n.dur + 0.02);
        offset += n.dur + n.gap;
      }
    };

    const playThrushPhrase = (now: number, target: AudioNode) => {
      const count = 3 + Math.floor(Math.random() * 3);
      const base = 2050 + Math.random() * 1150;
      let offset = 0;
      for (let i = 0; i < count; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + offset;
        const dur = 0.07 + Math.random() * 0.08;
        const f0 = base * (0.86 + Math.random() * 0.34);
        const f1 = f0 * (i % 2 === 0 ? 1.26 : 0.78);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f0, t0);
        osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.024, t0 + dur * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(target);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
        offset += dur + 0.045 + Math.random() * 0.055;
      }
    };

    const playDistantDove = (now: number, target: AudioNode) => {
      const pulses = [0, 0.32, 0.58];
      const base = 520 + Math.random() * 75;
      for (const p of pulses) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + p;
        const dur = p === 0 ? 0.24 : 0.18;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, t0);
        osc.frequency.exponentialRampToValueAtTime(base * 0.91, t0 + dur);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.022, t0 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(target);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      }
    };

    const triggerBird = () => {
      if (!this.isPlaying || this.currentMode !== 'birds') return;
      const now = ctx.currentTime;
      const distance = Math.random() * 0.75; // 0 = near, 0.75 = distant canopy
      const target = createVoiceBus(now, distance);
      const roll = Math.random();

      if (roll < 0.30) {
        playSongbirdTrill(now, target);
      } else if (roll < 0.58) {
        playForestWhistle(now, target);
      } else if (roll < 0.85) {
        playThrushPhrase(now, target);
      } else {
        playDistantDove(now, target);
      }

      // Organic conversational rhythm: occasional quick reply from another bird
      const isQuickReply = Math.random() < 0.28;
      const nextMs = isQuickReply
        ? 450 + Math.random() * 750
        : 1600 + Math.random() * 3800;
      const timerId = window.setTimeout(triggerBird, nextMs);
      this.activeTimers.push(timerId);
    };

    const initial = window.setTimeout(triggerBird, 450);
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
