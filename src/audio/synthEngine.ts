import type { SynthPreset } from '../types/music';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i += 1) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeStereoWav(left: Float32Array, right: Float32Array, sampleRate: number): Blob {
  const numSamples = left.length;
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = numSamples * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

const audioUrlCache = new Map<string, string>();
const MAX_CACHED_TRACK_AUDIO_URLS = 3;

/**
 * Release generated WAV object URLs when the player is torn down.
 * The cache is intentionally small so browsing the catalog cannot retain every
 * generated audio Blob for the lifetime of the tab.
 */
export function releaseGeneratedTrackAudioUrls(): void {
  for (const url of audioUrlCache.values()) {
    URL.revokeObjectURL(url);
  }
  audioUrlCache.clear();
}

/**
 * Generates a warm, atmospheric stereo musical loop encoded as a real WAV Blob URL
 * for playback inside a standard HTML5 Audio element.
 */
export function getOrGenerateTrackAudioUrl(trackId: string, durationSec: number, preset: SynthPreset): string {
  const existing = audioUrlCache.get(trackId);
  if (existing) {
    // Refresh insertion order to keep frequently replayed tracks in the small LRU cache.
    audioUrlCache.delete(trackId);
    audioUrlCache.set(trackId, existing);
    return existing;
  }

  const sampleRate = 16000;
  const safeDuration = Math.max(90, Math.min(180, Math.round(durationSec)));
  const totalSamples = safeDuration * sampleRate;
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const rng = createRng(preset.seed);
  const beatDur = 60 / preset.bpm;
  const barDur = beatDur * 4;
  const numBars = Math.ceil(safeDuration / barDur);

  // Build musical notes & pads per bar
  const padGain = preset.style === 'focus' ? 0.14 : preset.style === 'electronic' ? 0.08 : 0.11;
  const arpGain = preset.style === 'electronic' ? 0.11 : preset.style === 'acoustic' ? 0.16 : 0.075;
  const bassGain = preset.style === 'electronic' ? 0.2 : preset.style === 'lofi' ? 0.15 : 0.12;

  for (let bar = 0; bar < numBars; bar += 1) {
    const chord = preset.chords[bar % preset.chords.length];
    const barStartSec = bar * barDur;
    const barStartIdx = Math.floor(barStartSec * sampleRate);
    const barEndIdx = Math.min(totalSamples, Math.floor((barStartSec + barDur) * sampleRate));

    // 1. Warm stereo pad / Rhodes chord
    const freqs = chord.map((semi) => midiToFreq(preset.rootMidi + semi));
    const bassFreq = midiToFreq(preset.rootMidi + chord[0] - 12);

    for (let i = barStartIdx; i < barEndIdx; i += 1) {
      const tLocal = (i - barStartIdx) / sampleRate;
      const tGlobal = i / sampleRate;
      const barFrac = tLocal / barDur;

      const env =
        preset.style === 'lofi' || preset.style === 'acoustic'
          ? Math.min(1, tLocal / 0.18) * Math.exp(-tLocal * (preset.style === 'acoustic' ? 1.05 : 0.55))
          : Math.min(1, tLocal / 0.55) * Math.min(1, (barDur - tLocal) / 0.55);

      let padL = 0;
      let padR = 0;
      for (let c = 0; c < freqs.length; c += 1) {
        const f = freqs[c];
        const detuneL = 1 - 0.0022 * (c + 1);
        const detuneR = 1 + 0.0022 * (c + 1);
        const pan = c / Math.max(1, freqs.length - 1);
        const oscL = Math.sin(2 * Math.PI * f * detuneL * tGlobal) + 0.22 * Math.sin(4 * Math.PI * f * detuneL * tGlobal);
        const oscR = Math.sin(2 * Math.PI * f * detuneR * tGlobal) + 0.22 * Math.sin(4 * Math.PI * f * detuneR * tGlobal);
        padL += oscL * (0.75 - 0.35 * pan);
        padR += oscR * (0.4 + 0.35 * pan);
      }

      const norm = 1 / freqs.length;
      left[i] += padL * norm * padGain * env;
      right[i] += padR * norm * padGain * env;

      const bassEnv =
        preset.style === 'electronic'
          ? Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (tLocal / beatDur) - Math.PI), 0.7) * 0.7 + 0.3
          : Math.min(1, tLocal / 0.12) * (1 - 0.3 * barFrac);
      const bassSample =
        Math.sin(2 * Math.PI * bassFreq * tGlobal) +
        (preset.style === 'electronic' ? 0.32 * Math.sin(4 * Math.PI * bassFreq * tGlobal) : 0.14 * Math.sin(4 * Math.PI * bassFreq * tGlobal));
      left[i] += bassSample * bassGain * bassEnv;
      right[i] += bassSample * bassGain * bassEnv;
    }

    // 3. Melodic arpeggio / plucked guitar / glassy chime
    const stepsPerBar = preset.style === 'electronic' ? 8 : preset.style === 'focus' ? 4 : 8;
    const stepDur = barDur / stepsPerBar;
    for (let s = 0; s < stepsPerBar; s += 1) {
      if (preset.style === 'chill' && s % 2 === 1 && rng() > 0.55) continue;
      if (preset.style === 'lofi' && rng() > 0.72) continue;

      const chordTone = chord[(s + (bar % 2)) % chord.length];
      const octaveBoost = preset.style === 'acoustic' ? 12 : s % 4 === 3 ? 24 : 12;
      const noteFreq = midiToFreq(preset.rootMidi + chordTone + octaveBoost);
      const noteStartSec = barStartSec + s * stepDur;
      const noteLenSec = Math.min(safeDuration - noteStartSec, preset.style === 'focus' ? stepDur * 1.4 : stepDur * 1.15);
      const nStart = Math.floor(noteStartSec * sampleRate);
      const nEnd = Math.min(totalSamples, Math.floor((noteStartSec + noteLenSec) * sampleRate));
      const pan = 0.25 + 0.5 * ((s % 2 === 0 ? 0.2 : 0.8) + (rng() - 0.5) * 0.2);
      const decay = preset.style === 'electronic' ? 7.5 : preset.style === 'acoustic' ? 4.4 : 3.2;

      for (let i = nStart; i < nEnd; i += 1) {
        const dt = (i - nStart) / sampleRate;
        const env = Math.min(1, dt / 0.012) * Math.exp(-dt * decay);
        const harmonic =
          preset.style === 'acoustic'
            ? 0.45 * Math.sin(4 * Math.PI * noteFreq * dt) + 0.16 * Math.sin(6 * Math.PI * noteFreq * dt)
            : preset.style === 'electronic'
            ? 0.35 * Math.sin(4 * Math.PI * noteFreq * dt)
            : 0.2 * Math.sin(6 * Math.PI * noteFreq * dt);
        const tone = (Math.sin(2 * Math.PI * noteFreq * dt) + harmonic) * arpGain * env;
        left[i] += tone * (1 - pan * 0.65);
        right[i] += tone * (0.35 + pan * 0.65);
      }
    }

    // 4. Soft drums / kick / hi-hat texture by style
    if (preset.style === 'electronic' || preset.style === 'lofi' || preset.style === 'chill') {
      const kickBeats = preset.style === 'electronic' ? [0, 1, 2, 3] : preset.style === 'lofi' ? [0, 2.5] : [0, 2];
      for (const b of kickBeats) {
        const kStart = Math.floor((barStartSec + b * beatDur) * sampleRate);
        const kEnd = Math.min(totalSamples, kStart + Math.floor(0.24 * sampleRate));
        for (let i = kStart; i < kEnd; i += 1) {
          const dt = (i - kStart) / sampleRate;
          const pitch = 52 + 95 * Math.exp(-dt * 28);
          const env = Math.exp(-dt * 12);
          const amp = preset.style === 'electronic' ? 0.28 : 0.16;
          const k = Math.sin(2 * Math.PI * pitch * dt) * env * amp;
          left[i] += k;
          right[i] += k;
        }
      }

      const hatCount = preset.style === 'electronic' ? 8 : 4;
      for (let h = 0; h < hatCount; h += 1) {
        const hStart = Math.floor((barStartSec + (h + 0.5) * (barDur / hatCount)) * sampleRate);
        const hEnd = Math.min(totalSamples, hStart + Math.floor(0.055 * sampleRate));
        for (let i = hStart; i < hEnd; i += 1) {
          const dt = (i - hStart) / sampleRate;
          const noise = (rng() * 2 - 1) * Math.exp(-dt * 55);
          const amp = preset.style === 'electronic' ? 0.065 : 0.032;
          left[i] += noise * amp;
          right[i] += noise * amp * 0.92;
        }
      }
    }
  }

  if (preset.style === 'lofi' || preset.style === 'chill') {
    const bedLevel = preset.style === 'lofi' ? 0.012 : 0.007;
    let prevL = 0;
    let prevR = 0;
    for (let i = 0; i < totalSamples; i += 1) {
      const nL = rng() * 2 - 1;
      const nR = rng() * 2 - 1;
      prevL = prevL * 0.85 + nL * 0.15;
      prevR = prevR * 0.85 + nR * 0.15;
      left[i] += prevL * bedLevel;
      right[i] += prevR * bedLevel;
      if (preset.style === 'lofi' && rng() > 0.9994) {
        const pop = (rng() - 0.5) * 0.07;
        left[i] += pop;
        right[i] += pop * 0.8;
      }
    }
  }

  const delaySamples = Math.floor(beatDur * 0.75 * sampleRate);
  for (let i = delaySamples; i < totalSamples; i += 1) {
    left[i] += right[i - delaySamples] * 0.22;
    right[i] += left[i - delaySamples] * 0.18;
  }

  const fadeIn = Math.floor(0.25 * sampleRate);
  const fadeOut = Math.floor(1.2 * sampleRate);
  for (let i = 0; i < totalSamples; i += 1) {
    let gain = 1;
    if (i < fadeIn) gain = i / fadeIn;
    if (i > totalSamples - fadeOut) gain = (totalSamples - i) / fadeOut;
    left[i] = Math.tanh(left[i] * 1.15) * gain * 0.88;
    right[i] = Math.tanh(right[i] * 1.15) * gain * 0.88;
  }

  const blob = encodeStereoWav(left, right, sampleRate);
  const url = URL.createObjectURL(blob);
  audioUrlCache.set(trackId, url);

  while (audioUrlCache.size > MAX_CACHED_TRACK_AUDIO_URLS) {
    const oldestEntry = audioUrlCache.entries().next();
    if (oldestEntry.done) break;
    const [oldestTrackId, oldestUrl] = oldestEntry.value;
    audioUrlCache.delete(oldestTrackId);
    URL.revokeObjectURL(oldestUrl);
  }

  return url;
}
