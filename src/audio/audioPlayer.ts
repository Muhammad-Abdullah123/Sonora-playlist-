import type { EqSettings, Track } from '../types/music';
import { getOrGenerateTrackAudioUrl, releaseGeneratedTrackAudioUrls } from './synthEngine';

/**
 * Reusable HTML5 Audio + Web Audio API 3-band EQ & frequency analyser engine.
 * Works seamlessly with both synthesized WAV blobs and user-imported local audio files.
 */
export class SonoraAudioEngine {
  public readonly audio: HTMLAudioElement;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private trebleFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private loadedTrackId: string | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.crossOrigin = 'anonymous';
  }

  private ensureGraph(): void {
    if (this.audioCtx) {
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {});
      }
      return;
    }
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    try {
      const ctx = new AudioContextCtor();
      const source = ctx.createMediaElementSource(this.audio);

      const bass = ctx.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 180;

      const mid = ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 1000;
      mid.Q.value = 0.9;

      const treble = ctx.createBiquadFilter();
      treble.type = 'highshelf';
      treble.frequency.value = 4200;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;

      source.connect(bass);
      bass.connect(mid);
      mid.connect(treble);
      treble.connect(analyser);
      analyser.connect(ctx.destination);

      this.audioCtx = ctx;
      this.sourceNode = source;
      this.bassFilter = bass;
      this.midFilter = mid;
      this.trebleFilter = treble;
      this.analyser = analyser;
      this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    } catch {
      // Fallback: continue direct HTMLAudioElement output without Web Audio graph
    }
  }

  public loadTrack(track: Track): string {
    const src = track.isLocal && track.localAudioUrl
      ? track.localAudioUrl
      : getOrGenerateTrackAudioUrl(track.id, track.duration, track.synth);

    if (this.loadedTrackId !== track.id || this.audio.src !== src) {
      this.audio.src = src;
      this.loadedTrackId = track.id;
      this.audio.load();
    }
    return src;
  }

  public async play(track: Track): Promise<void> {
    this.ensureGraph();
    this.loadTrack(track);
    await this.audio.play();
  }

  public pause(): void {
    this.audio.pause();
  }

  public seek(seconds: number): void {
    if (!Number.isFinite(seconds)) return;
    const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : seconds;
    this.audio.currentTime = Math.max(0, Math.min(dur, seconds));
  }

  public setVolume(volume: number, muted: boolean): void {
    this.audio.volume = Math.max(0, Math.min(1, volume));
    this.audio.muted = muted;
  }

  public applyEq(eq: EqSettings): void {
    if (this.bassFilter) this.bassFilter.gain.value = eq.bass;
    if (this.midFilter) this.midFilter.gain.value = eq.mid;
    if (this.trebleFilter) this.trebleFilter.gain.value = eq.treble;
  }

  public getFrequencyLevels(barCount = 16): number[] {
    if (!this.analyser || !this.freqData) {
      return Array.from({ length: barCount }, () => 0.16);
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const out: number[] = [];
    const usableBins = Math.min(this.freqData.length, 24);
    for (let i = 0; i < barCount; i += 1) {
      const idx = Math.floor((i / barCount) * usableBins);
      const raw = this.freqData[idx] ?? 0;
      out.push(Math.max(0.14, Math.min(1, raw / 255)));
    }
    return out;
  }

  public destroy(): void {
    this.audio.pause();
    this.audio.src = '';
    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    // The media element no longer references generated blobs, so they can be released.
    releaseGeneratedTrackAudioUrls();
  }
}
