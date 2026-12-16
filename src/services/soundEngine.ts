/**
 * Calm Tech Web Audio API synthesizer.
 * Produces soft, non-intrusive acoustic cues without external audio files.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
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

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  /** Subtle single harmonic pulse when starting a focus block */
  playStartCue(): void {
    this.playTone(392.0, 0, 0.35, 0.04); // G4
  }

  /**
   * Gentle, non-intrusive chime when reaching 00:00 and entering Silent Overtime (Flow).
   * Designed to inform peripheral awareness without breaking deep concentration.
   */
  playFlowCue(): void {
    this.playTone(440.0, 0, 1.1, 0.055);     // A4
    this.playTone(554.37, 0.18, 1.3, 0.045); // C#5
  }

  /** Warm ascending chord when a break completes naturally */
  playBreakCompleteCue(): void {
    this.playTone(329.63, 0, 0.9, 0.05);     // E4
    this.playTone(440.0, 0.16, 1.0, 0.05);   // A4
    this.playTone(659.25, 0.32, 1.2, 0.04);  // E5
  }
}

export const soundEngine = new SoundEngine();
