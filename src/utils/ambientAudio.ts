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
  private generation = 0;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;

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

    this.generation += 1;
    if (this.stopTimer !== null) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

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
    const stopGen = ++this.generation;
    if (this.stopTimer !== null) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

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
    const oldLfoGain = this.lfoGain;
    const oldFilter = this.filter;
    const oldMasterGain = this.masterGain;

    this.oscillators = [];
    this.lfo = null;
    this.lfoGain = null;
    this.filter = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.activeTrackId = null;

    this.stopTimer = setTimeout(() => {
      this.stopTimer = null;
      this.disconnectBatch(oldOscs, oldLfo, oldLfoGain, oldFilter, oldMasterGain);
      if (this.generation === stopGen && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {
          // ignore suspension failures
        });
      }
    }, 240);
  }

  private disconnectBatch(
    oscs: OscillatorNode[],
    lfo: OscillatorNode | null,
    lfoGain: GainNode | null,
    filter: BiquadFilterNode | null,
    masterGain: GainNode | null
  ): void {
    oscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    if (lfo) {
      try {
        lfo.stop();
        lfo.disconnect();
      } catch {
        // ignore
      }
    }
    try {
      lfoGain?.disconnect();
    } catch {
      // ignore
    }
    try {
      filter?.disconnect();
    } catch {
      // ignore
    }
    try {
      masterGain?.disconnect();
    } catch {
      // ignore
    }
  }

  private stopNodes(): void {
    this.disconnectBatch(
      this.oscillators,
      this.lfo,
      this.lfoGain,
      this.filter,
      this.masterGain
    );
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
