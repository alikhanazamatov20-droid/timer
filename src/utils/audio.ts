import { SoundType } from '../types';

class SoundSynthesizer {
  private audioCtx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public playSound(type: SoundType, volume = 0.8) {
    if (type === 'none' || volume <= 0) return;

    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, now);
      masterGain.connect(ctx.destination);

      switch (type) {
        case 'chime':
          this.playChime(ctx, masterGain, now);
          break;
        case 'gong':
          this.playGong(ctx, masterGain, now);
          break;
        case 'marimba':
          this.playMarimba(ctx, masterGain, now);
          break;
        case 'digital':
          this.playDigitalBeep(ctx, masterGain, now);
          break;
      }
    } catch (e) {
      console.warn('Audio playback not supported or user gesture needed', e);
    }
  }

  private playChime(ctx: AudioContext, destination: GainNode, now: number) {
    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);

      gain.gain.setValueAtTime(0, now + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.4, now + idx * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 1.2);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 1.25);
    });
  }

  private playGong(ctx: AudioContext, destination: GainNode, now: number) {
    const fundamental = 130.81; // C3 low deep tone
    const partials = [1, 2.76, 5.4, 8.9];

    partials.forEach((multiplier) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fundamental * multiplier, now);

      gain.gain.setValueAtTime(0.5 / multiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(now);
      osc.stop(now + 2.6);
    });
  }

  private playMarimba(ctx: AudioContext, destination: GainNode, now: number) {
    const notes = [440, 554.37, 659.25]; // A4, C#5, E5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.15);

      gain.gain.setValueAtTime(0.6, now + idx * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.4);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(now + idx * 0.15);
      osc.stop(now + idx * 0.15 + 0.45);
    });
  }

  private playDigitalBeep(ctx: AudioContext, destination: GainNode, now: number) {
    [880, 880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);

      gain.gain.setValueAtTime(0.2, now + idx * 0.12);
      gain.gain.setValueAtTime(0.2, now + idx * 0.12 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.1);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.11);
    });
  }

  public playWarning(volume = 0.5) {
    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(587.33, now + 0.15);

      gain.gain.setValueAtTime(volume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // ignore
    }
  }
}

export const soundSynth = new SoundSynthesizer();
