import type { EqPresetId, EqSettings, Playlist, RepeatMode, SortKey, Track } from '../types/music';

export const EQ_PRESETS: Record<EqPresetId, { label: string; bass: number; mid: number; treble: number }> = {
  flat: { label: 'Flat', bass: 0, mid: 0, treble: 0 },
  'bass-boost': { label: 'Bass Boost', bass: 6, mid: -1, treble: 2 },
  crystal: { label: 'Crystal Clear', bass: 2, mid: 1, treble: 6 },
  'warm-lofi': { label: 'Warm Lo-Fi', bass: 4, mid: 2, treble: -4 },
  'late-night': { label: 'Late Night', bass: 3, mid: -2, treble: 3 },
};

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function filterTracks(
  tracks: Track[],
  query: string,
  categoryFilter: string = 'All'
): Track[] {
  const trimmed = query.trim().toLowerCase();
  return tracks.filter((track) => {
    const matchesCategory =
      categoryFilter === 'All' || track.category === categoryFilter;
    if (!matchesCategory) return false;
    if (!trimmed) return true;
    return (
      track.title.toLowerCase().includes(trimmed) ||
      track.artist.toLowerCase().includes(trimmed) ||
      track.album.toLowerCase().includes(trimmed) ||
      track.category.toLowerCase().includes(trimmed)
    );
  });
}

export function sortTracks(
  tracks: Track[],
  sortKey: SortKey,
  direction: 'asc' | 'desc' = 'asc'
): Track[] {
  if (sortKey === 'default') return [...tracks];
  const factor = direction === 'asc' ? 1 : -1;
  return [...tracks].sort((a, b) => {
    if (sortKey === 'title') {
      return a.title.localeCompare(b.title) * factor;
    }
    if (sortKey === 'artist') {
      return a.artist.localeCompare(b.artist) * factor;
    }
    return (a.duration - b.duration) * factor;
  });
}

export function getNextTrackIndex(params: {
  currentIndex: number;
  queueLength: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  fromAutoEnd?: boolean;
  rng?: () => number;
}): number | null {
  const { currentIndex, queueLength, shuffle, repeatMode, fromAutoEnd = false, rng = Math.random } = params;
  if (queueLength <= 0) return null;
  if (repeatMode === 'one' && fromAutoEnd) {
    return clampNumber(currentIndex, 0, queueLength - 1);
  }
  if (shuffle && queueLength > 1) {
    let candidate = Math.floor(rng() * queueLength);
    if (candidate === currentIndex) {
      candidate = (candidate + 1) % queueLength;
    }
    return candidate;
  }
  const next = currentIndex + 1;
  if (next < queueLength) {
    return next;
  }
  if (repeatMode === 'all' || !fromAutoEnd) {
    return 0;
  }
  return null;
}

export function getPrevTrackIndex(params: {
  currentIndex: number;
  queueLength: number;
  currentTime: number;
}): number | null {
  const { currentIndex, queueLength, currentTime } = params;
  if (queueLength <= 0) return null;
  if (currentTime > 3) {
    return clampNumber(currentIndex, 0, queueLength - 1);
  }
  return currentIndex <= 0 ? queueLength - 1 : currentIndex - 1;
}

export function toggleIdInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function pushRecentTrack(recentIds: string[], trackId: string, limit = 16): string[] {
  const filtered = recentIds.filter((id) => id !== trackId);
  return [trackId, ...filtered].slice(0, limit);
}

export function cycleRepeatMode(current: RepeatMode): RepeatMode {
  if (current === 'off') return 'all';
  if (current === 'all') return 'one';
  return 'off';
}

export function validatePlaylistName(name: string, existingNames: string[]): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter a playlist name.';
  if (trimmed.length < 2) return 'Playlist name must be at least 2 characters.';
  if (trimmed.length > 48) return 'Playlist name must be 48 characters or fewer.';
  const duplicate = existingNames.some((existing) => existing.trim().toLowerCase() === trimmed.toLowerCase());
  if (duplicate) return 'A playlist with this name already exists.';
  return null;
}

export function addTrackToPlaylist(playlists: Playlist[], playlistId: string, trackId: string): Playlist[] {
  return playlists.map((pl) => {
    if (pl.id !== playlistId) return pl;
    if (pl.trackIds.includes(trackId)) return pl;
    return { ...pl, trackIds: [...pl.trackIds, trackId] };
  });
}

export function removeTrackFromPlaylist(playlists: Playlist[], playlistId: string, trackId: string): Playlist[] {
  return playlists.map((pl) => {
    if (pl.id !== playlistId) return pl;
    return { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) };
  });
}

export function formatTotalDuration(tracks: Track[]): string {
  const totalSec = tracks.reduce((sum, t) => sum + (Number.isFinite(t.duration) ? t.duration : 0), 0);
  const mins = Math.round(totalSec / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`;
}

export function getDefaultEq(): EqSettings {
  return { preset: 'flat', bass: 0, mid: 0, treble: 0 };
}
