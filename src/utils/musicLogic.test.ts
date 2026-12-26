import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTime,
  filterTracks,
  sortTracks,
  getNextTrackIndex,
  getPrevTrackIndex,
  toggleIdInList,
  pushRecentTrack,
  cycleRepeatMode,
  validatePlaylistName,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
} from './musicLogic';
import type { Playlist, Track } from '../types/music';

const sampleTracks: Track[] = [
  {
    id: 't1',
    title: 'Midnight Echoes',
    artist: 'Luna Ray',
    album: 'Nocturne Glass',
    category: 'Chill Vibes',
    duration: 227,
    year: 2026,
    artwork: { base: '#061518', secondary: '#14333d', accent: '#39FF14', highlight: '#45d9e8', motif: 'rain' },
    synth: { bpm: 88, rootMidi: 57, scale: 'minor', chords: [[0, 3, 7, 10]], style: 'chill', seed: 1 },
  },
  {
    id: 't2',
    title: 'Emerald Pulse',
    artist: 'Kairo Vance',
    album: 'Neon Horizon',
    category: 'Electronic Energy',
    duration: 194,
    year: 2026,
    artwork: { base: '#08180e', secondary: '#13361f', accent: '#39FF14', highlight: '#a5ff80', motif: 'prism' },
    synth: { bpm: 122, rootMidi: 52, scale: 'minor', chords: [[0, 3, 7]], style: 'electronic', seed: 2 },
  },
  {
    id: 't3',
    title: 'Amber Rain',
    artist: 'Milo Sato',
    album: 'Tape Study',
    category: 'Lo-Fi Sessions',
    duration: 168,
    year: 2025,
    artwork: { base: '#121814', secondary: '#243129', accent: '#A5FF80', highlight: '#d8f3c6', motif: 'vinyl' },
    synth: { bpm: 78, rootMidi: 55, scale: 'dorian', chords: [[0, 3, 7, 10]], style: 'lofi', seed: 3 },
  },
];

test('formatTime formats seconds into mm:ss cleanly', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(92), '1:32');
  assert.equal(formatTime(227), '3:47');
  assert.equal(formatTime(-5), '0:00');
  assert.equal(formatTime(Number.NaN), '0:00');
});

test('filterTracks filters by query and category', () => {
  assert.equal(filterTracks(sampleTracks, '').length, 3);
  assert.equal(filterTracks(sampleTracks, 'midnight').length, 1);
  assert.equal(filterTracks(sampleTracks, 'kairo')[0].id, 't2');
  assert.equal(filterTracks(sampleTracks, '', 'Lo-Fi Sessions')[0].id, 't3');
  assert.equal(filterTracks(sampleTracks, 'midnight', 'Electronic Energy').length, 0);
});

test('sortTracks sorts by title, artist, and duration', () => {
  assert.deepEqual(sortTracks(sampleTracks, 'title', 'asc').map((t) => t.id), ['t3', 't2', 't1']);
  assert.deepEqual(sortTracks(sampleTracks, 'artist', 'asc').map((t) => t.id), ['t2', 't1', 't3']);
  assert.deepEqual(sortTracks(sampleTracks, 'duration', 'desc').map((t) => t.id), ['t1', 't2', 't3']);
});

test('getNextTrackIndex handles normal, wrap, repeat one, and shuffle', () => {
  assert.equal(getNextTrackIndex({ currentIndex: 0, queueLength: 3, shuffle: false, repeatMode: 'off' }), 1);
  assert.equal(getNextTrackIndex({ currentIndex: 2, queueLength: 3, shuffle: false, repeatMode: 'off', fromAutoEnd: true }), null);
  assert.equal(getNextTrackIndex({ currentIndex: 2, queueLength: 3, shuffle: false, repeatMode: 'all', fromAutoEnd: true }), 0);
  assert.equal(getNextTrackIndex({ currentIndex: 1, queueLength: 3, shuffle: false, repeatMode: 'one', fromAutoEnd: true }), 1);
  assert.equal(getNextTrackIndex({ currentIndex: 1, queueLength: 3, shuffle: true, repeatMode: 'all', rng: () => 0.4 }), 2);
});

test('getPrevTrackIndex restarts track if > 3s else wraps to previous', () => {
  assert.equal(getPrevTrackIndex({ currentIndex: 1, queueLength: 3, currentTime: 5 }), 1);
  assert.equal(getPrevTrackIndex({ currentIndex: 1, queueLength: 3, currentTime: 1.5 }), 0);
  assert.equal(getPrevTrackIndex({ currentIndex: 0, queueLength: 3, currentTime: 0 }), 2);
});

test('favorites, recents, and repeat cycling work deterministically', () => {
  assert.deepEqual(toggleIdInList(['t1'], 't2'), ['t1', 't2']);
  assert.deepEqual(toggleIdInList(['t1', 't2'], 't1'), ['t2']);
  assert.deepEqual(pushRecentTrack(['t1', 't2', 't3'], 't2', 3), ['t2', 't1', 't3']);
  assert.equal(cycleRepeatMode('off'), 'all');
  assert.equal(cycleRepeatMode('all'), 'one');
  assert.equal(cycleRepeatMode('one'), 'off');
});

test('playlist validation and track membership helpers', () => {
  assert.ok(validatePlaylistName('   ', ['Chill Vibes']));
  assert.ok(validatePlaylistName('A', ['Chill Vibes']));
  assert.ok(validatePlaylistName('chill vibes', ['Chill Vibes']));
  assert.equal(validatePlaylistName('Night Drive', ['Chill Vibes']), null);

  const initial: Playlist[] = [
    {
      id: 'p1',
      name: 'Night Drive',
      description: 'Test',
      category: 'Custom',
      trackIds: ['t1'],
      artwork: sampleTracks[0].artwork,
      isCustom: true,
      createdAt: 1,
    },
  ];
  const added = addTrackToPlaylist(initial, 'p1', 't2');
  assert.deepEqual(added[0].trackIds, ['t1', 't2']);
  assert.deepEqual(addTrackToPlaylist(added, 'p1', 't2')[0].trackIds, ['t1', 't2']);
  assert.deepEqual(removeTrackFromPlaylist(added, 'p1', 't1')[0].trackIds, ['t2']);
});

test('catalog provides 45 distinct tracks (9 per category), each >= 90 seconds', async () => {
  const { INITIAL_TRACKS, BUILTIN_PLAYLISTS } = await import('../data/catalog');
  assert.equal(INITIAL_TRACKS.length, 45);
  assert.equal(new Set(INITIAL_TRACKS.map((t) => t.id)).size, INITIAL_TRACKS.length);
  assert.ok(BUILTIN_PLAYLISTS.length >= 5);
  for (const pl of BUILTIN_PLAYLISTS) {
    assert.equal(pl.trackIds.length, 9, `${pl.name} must have 9 tracks`);
    assert.equal(new Set(pl.trackIds).size, pl.trackIds.length, `${pl.name} tracks must be unique`);
    for (const tid of pl.trackIds) {
      const track = INITIAL_TRACKS.find((t) => t.id === tid);
      assert.ok(track, `Track ${tid} missing`);
      assert.equal(track.category, pl.category, `${track.title} must match ${pl.category}`);
      assert.ok(track.duration >= 90, `${track.title} duration ${track.duration}s must be >= 90s`);
    }
  }
});
