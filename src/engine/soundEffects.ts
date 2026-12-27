class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delaySec = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playStart() {
    this.playTone(523.25, 0.14, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.15, 0.08);
  }

  playCheckpoint(stepIndex: number) {
    const base = 587.33 * Math.pow(1.08, stepIndex);
    this.playTone(base, 0.16, 'sine', 0.13, 0);
    this.playTone(base * 1.25, 0.2, 'sine', 0.11, 0.06);
  }

  playOffTrack() {
    this.playTone(230, 0.15, 'triangle', 0.1, 0);
    this.playTone(185, 0.16, 'triangle', 0.08, 0.07);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.15, idx * 0.09);
    });
  }

  playPageTurn() {
    this.playTone(440, 0.1, 'sine', 0.1, 0);
    this.playTone(587.33, 0.14, 'sine', 0.1, 0.06);
  }

  playKeyHit(streak = 0) {
    const semitoneBoost = Math.min(streak, 10);
    const freq = 523.25 * Math.pow(1.04, semitoneBoost);
    this.playTone(freq, 0.11, 'sine', 0.12, 0);
  }

  playWordComplete() {
    this.playTone(587.33, 0.13, 'triangle', 0.13, 0);
    this.playTone(783.99, 0.18, 'triangle', 0.13, 0.07);
  }
}

export const soundEngine = new SoundEngine();
