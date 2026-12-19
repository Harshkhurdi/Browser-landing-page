import type { AmbientTrack } from './browserEngine';

/**
 * Gentle, zero-dependency Web Audio API ambient focus soundscape synthesizer.
 * Creates warm, softly breathing low-pass harmonic pads tailored to each built-in track.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private isPlaying = false;
  private volume = 0.45;
  private activeTrackId: string | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public start(track: AmbientTrack, volume = this.volume): boolean {
    this.volume = volume;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.stopNodes();

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Ignore autoplay policy rejection until user gesture
      });
    }

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, this.volume * 0.16), now + 0.6);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.filterHz, now);
    filter.Q.setValueAtTime(0.7, now);

    // Subtle slow breathing LFO on the filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now);
    lfoGain.gain.setValueAtTime(track.filterHz * 0.22, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    const oscillators: OscillatorNode[] = [];
    track.frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      // Micro-detune for warm analog glass chorusing
      osc.detune.setValueAtTime((idx - 1.5) * 4.2, now);

      const level = idx === 0 ? 0.34 : 0.18 / (idx * 0.65);
      oscGain.gain.setValueAtTime(level, now);

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      oscillators.push(osc);
    });

    this.masterGain = masterGain;
    this.filter = filter;
    this.oscillators = oscillators;
    this.lfo = lfo;
    this.lfoGain = lfoGain;
    this.isPlaying = true;
    this.activeTrackId = track.id;
    return true;
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.16), now, 0.08);
    }
  }

  public stop(): void {
    if (!this.ctx || !this.masterGain) {
      this.stopNodes();
      return;
    }

    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
    } catch {
      // ignore
    }

    const oldOscs = this.oscillators;
    const oldLfo = this.lfo;
    this.oscillators = [];
    this.lfo = null;
    this.isPlaying = false;
    this.activeTrackId = null;

    setTimeout(() => {
      oldOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
      });
      if (oldLfo) {
        try {
          oldLfo.stop();
          oldLfo.disconnect();
        } catch {
          // ignore
        }
      }
    }, 240);
  }

  private stopNodes(): void {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    if (this.lfo) {
      try {
        this.lfo.stop();
        this.lfo.disconnect();
      } catch {
        // ignore
      }
    }
    this.oscillators = [];
    this.lfo = null;
    this.lfoGain = null;
    this.filter = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.activeTrackId = null;
  }

  public getActiveTrackId(): string | null {
    return this.activeTrackId;
  }
}

export const ambientAudio = new AmbientAudioEngine();
