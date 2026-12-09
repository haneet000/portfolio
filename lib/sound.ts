"use client";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (enabled && typeof window !== "undefined" && !this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (enabled && this.ctx?.state === "suspended") {
      void this.ctx.resume();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainValue = 0.035,
    endFreq?: number
  ) {
    if (!this.enabled || !this.ctx) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public click() {
    this.playTone(680, 0.045, "triangle", 0.03, 340);
  }

  public hover() {
    this.playTone(960, 0.028, "sine", 0.016, 1180);
  }

  public ack() {
    if (!this.enabled || !this.ctx) return;
    this.playTone(523.25, 0.08, "sine", 0.035, 659.25);
    window.setTimeout(() => {
      this.playTone(783.99, 0.14, "sine", 0.035, 1046.5);
    }, 65);
  }
}

export const soundEngine = new SoundEngine();
