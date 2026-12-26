export type RepeatMode = 'off' | 'all' | 'one';

export type SortKey = 'default' | 'title' | 'artist' | 'duration';

export type NavView =
  | 'home'
  | 'search'
  | 'library'
  | 'liked'
  | 'recent'
  | 'playlist';

export type PlaylistCategory =
  | 'Chill Vibes'
  | 'Electronic Energy'
  | 'Lo-Fi Sessions'
  | 'Focus Mode'
  | 'Acoustic Collection'
  | 'Custom';

export interface ArtworkTheme {
  base: string;
  secondary: string;
  accent: string;
  highlight: string;
  motif: 'rain' | 'prism' | 'waves' | 'vinyl' | 'aurora' | 'rings' | 'mist' | 'horizon';
  subtitle?: string;
}

export interface SynthPreset {
  bpm: number;
  rootMidi: number;
  scale: 'minor' | 'major' | 'dorian' | 'pentatonic' | 'lydian';
  chords: number[][]; // semitone offsets per chord
  style: 'chill' | 'electronic' | 'lofi' | 'focus' | 'acoustic';
  seed: number;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  category: Exclude<PlaylistCategory, 'Custom'>;
  duration: number; // seconds
  year: number;
  artwork: ArtworkTheme;
  synth: SynthPreset;
  verified?: boolean;
  /** Present when user imports a local audio file (.mp3, .wav, etc.) */
  localAudioUrl?: string;
  isLocal?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  category: PlaylistCategory;
  trackIds: string[];
  artwork: ArtworkTheme;
  isCustom?: boolean;
  createdAt: number;
}

export interface EqSettings {
  preset: EqPresetId;
  bass: number;   // -12 to 12 dB
  mid: number;    // -12 to 12 dB
  treble: number; // -12 to 12 dB
}

export type EqPresetId = 'flat' | 'bass-boost' | 'crystal' | 'warm-lofi' | 'late-night';

export interface PersistedState {
  favorites: string[];
  recentlyPlayed: string[];
  customPlaylists: Playlist[];
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  lastTrackId: string;
  eq: EqSettings;
}
