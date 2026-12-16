import type { SoundscapeMode } from '../domain/types';

export type SoundscapeDynamics = 'focus' | 'closing' | 'flow';

export const SOUNDSCAPE_OPTIONS: { id: SoundscapeMode; label: string; hint: string }[] = [
  { id: 'off', label: 'Silêncio', hint: 'Sem áudio ambiente' },
  { id: 'brown', label: 'Ruído Marrom', hint: 'Grave, profundo e acolhedor' },
  { id: 'pink', label: 'Ruído Rosa', hint: 'Chuva suave equilibrada' },
  { id: 'drone', label: 'Pad Calmo', hint: 'Harmônico minimalista' },
];

/**
 * Pure Web Audio API reactive generative soundscape engine.
 * Synthesizes looping brown/pink noise or a warm ambient harmonic pad offline,
 * and subtly modulates filter warmth during the last 2 minutes of focus or in Flow Overtime.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private activeNodes: AudioNode[] = [];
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
    type: 'brown' | 'pink',
  ): AudioBuffer {
    const durationSec = 4;
    const length = ctx.sampleRate * durationSec;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      if (type === 'brown') {
        let lastOut = 0.0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.8;
        }
      } else {
        // Paul Kellet's refined pink noise filter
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
    if (mode === 'brown') {
      if (dynamics === 'closing') return 820; // gently brightens in final 2 min
      if (dynamics === 'flow') return 420;    // deeper, warmer cocoon in flow
      return 560;
    }
    if (mode === 'pink') {
      if (dynamics === 'closing') return 1350;
      if (dynamics === 'flow') return 720;
      return 950;
    }
    // drone
    if (dynamics === 'closing') return 680;
    if (dynamics === 'flow') return 380;
    return 480;
  }

  private stopSourcesNow(): void {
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
    filter.Q.setValueAtTime(0.7, ctx.currentTime);

    const masterGain = ctx.createGain();
    const baseScale = mode === 'drone' ? 0.12 : 0.28;
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, this.targetVolume * baseScale),
      ctx.currentTime + 0.9,
    );

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    const nodes: AudioNode[] = [];

    if (mode === 'brown' || mode === 'pink') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, mode);
      source.loop = true;
      source.connect(filter);
      source.start();
      nodes.push(source);
    } else if (mode === 'drone') {
      // Soft calm fifth + octave pad (C3, G3, C4) with subtle detune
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
    }

    this.filter = filter;
    this.masterGain = masterGain;
    this.activeNodes = nodes;
    this.currentMode = mode;
    this.isPlaying = true;
  }

  update(volume: number, dynamics: SoundscapeDynamics): void {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (!this.isPlaying || !this.ctx || !this.filter || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const baseScale = this.currentMode === 'drone' ? 0.12 : 0.28;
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
