import type { PersistedState } from '../types/music';
import { getDefaultEq } from './musicLogic';

const STORAGE_KEY = 'sonora_player_state_v1';

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  favorites: ['midnight-echoes', 'emerald-pulse', 'amber-tape'],
  recentlyPlayed: ['midnight-echoes'],
  customPlaylists: [],
  volume: 0.72,
  muted: false,
  shuffle: false,
  repeatMode: 'all',
  lastTrackId: 'midnight-echoes',
  eq: getDefaultEq(),
};

export function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter((x) => typeof x === 'string') : DEFAULT_PERSISTED_STATE.favorites,
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed.filter((x) => typeof x === 'string') : DEFAULT_PERSISTED_STATE.recentlyPlayed,
      customPlaylists: Array.isArray(parsed.customPlaylists) ? parsed.customPlaylists : [],
      volume: typeof parsed.volume === 'number' && Number.isFinite(parsed.volume) ? Math.min(1, Math.max(0, parsed.volume)) : DEFAULT_PERSISTED_STATE.volume,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      shuffle: typeof parsed.shuffle === 'boolean' ? parsed.shuffle : false,
      repeatMode: parsed.repeatMode === 'off' || parsed.repeatMode === 'all' || parsed.repeatMode === 'one' ? parsed.repeatMode : 'all',
      lastTrackId: typeof parsed.lastTrackId === 'string' ? parsed.lastTrackId : DEFAULT_PERSISTED_STATE.lastTrackId,
      eq: parsed.eq && typeof parsed.eq === 'object'
        ? {
            preset: parsed.eq.preset || 'flat',
            bass: typeof parsed.eq.bass === 'number' ? parsed.eq.bass : 0,
            mid: typeof parsed.eq.mid === 'number' ? parsed.eq.mid : 0,
            treble: typeof parsed.eq.treble === 'number' ? parsed.eq.treble : 0,
          }
        : getDefaultEq(),
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
