import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Heart,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SonoraAudioEngine } from './audio/audioPlayer';
import { AlbumArtwork } from './components/AlbumArtwork';
import { BottomMiniBar } from './components/BottomMiniBar';
import { CrystalPlayerHero } from './components/CrystalPlayerHero';
import { EqualizerPanel } from './components/EqualizerPanel';
import { FullscreenPlayer } from './components/FullscreenPlayer';
import { PlaylistGrid } from './components/PlaylistGrid';
import { PlaylistModal } from './components/PlaylistModal';
import { QueuePanel } from './components/QueuePanel';
import { Sidebar, SonoraLogo } from './components/Sidebar';
import { TrackList } from './components/TrackList';
import { BUILTIN_PLAYLISTS, INITIAL_TRACKS, PLAYLIST_CATEGORIES } from './data/catalog';
import type {
  EqSettings,
  NavView,
  Playlist,
  RepeatMode,
  SortKey,
  Track,
} from './types/music';
import {
  addTrackToPlaylist,
  cycleRepeatMode,
  filterTracks,
  formatTotalDuration,
  getNextTrackIndex,
  getPrevTrackIndex,
  pushRecentTrack,
  removeTrackFromPlaylist,
  sortTracks,
  toggleIdInList,
} from './utils/musicLogic';
import { loadPersistedState, savePersistedState } from './utils/storage';

const CUSTOM_PALETTES = [
  { base: '#061518', secondary: '#143b3f', accent: '#39FF14', highlight: '#4ae3d6', motif: 'aurora' as const },
  { base: '#0a1610', secondary: '#1d3c27', accent: '#A5FF80', highlight: '#6ee7b7', motif: 'rings' as const },
  { base: '#11161b', secondary: '#21343d', accent: '#1CFF78', highlight: '#7dd3fc', motif: 'waves' as const },
];

export default function App() {
  const initialState = useMemo(() => loadPersistedState(), []);

  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(initialState.customPlaylists);
  const [favorites, setFavorites] = useState<string[]>(initialState.favorites);
  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(initialState.recentlyPlayed);

  const [activeView, setActiveView] = useState<NavView>('home');
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const [currentTrackId, setCurrentTrackId] = useState<string>(() => {
    const found = INITIAL_TRACKS.some((t) => t.id === initialState.lastTrackId);
    return found ? initialState.lastTrackId : INITIAL_TRACKS[0].id;
  });
  const [queueSourceId, setQueueSourceId] = useState<string | null>(null);
  const [queueLabel, setQueueLabel] = useState<string>('Playing from library');

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(() => {
    const match = INITIAL_TRACKS.find((t) => t.id === initialState.lastTrackId);
    return match ? match.duration : INITIAL_TRACKS[0].duration;
  });
  const [volume, setVolume] = useState(initialState.volume);
  const [muted, setMuted] = useState(initialState.muted);
  const [shuffle, setShuffle] = useState(initialState.shuffle);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(initialState.repeatMode);
  const [eq, setEq] = useState<EqSettings>(initialState.eq);

  const [eqOpen, setEqOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const engineRef = useRef<SonoraAudioEngine | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const localAudioUrlsRef = useRef<string[]>([]);

  // Refs to read latest values inside audio event listeners without tearing down engine
  const stateRef = useRef({
    queueTracks: INITIAL_TRACKS,
    currentTrackId,
    shuffle,
    repeatMode,
  });

  const allPlaylists = useMemo(
    () => [...BUILTIN_PLAYLISTS, ...customPlaylists],
    [customPlaylists]
  );

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) ?? tracks[0],
    [tracks, currentTrackId]
  );

  const activePlaylist = useMemo(
    () => (activePlaylistId ? allPlaylists.find((p) => p.id === activePlaylistId) ?? null : null),
    [allPlaylists, activePlaylistId]
  );

  const queueTracks = useMemo(() => {
    if (queueSourceId === 'liked') {
      const list = tracks.filter((t) => favorites.includes(t.id));
      return list.length > 0 ? list : tracks;
    }
    if (queueSourceId === 'recent') {
      const list = recentlyPlayed
        .map((id) => tracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t));
      return list.length > 0 ? list : tracks;
    }
    if (queueSourceId) {
      const pl = allPlaylists.find((p) => p.id === queueSourceId);
      if (pl) {
        const list = pl.trackIds
          .map((id) => tracks.find((t) => t.id === id))
          .filter((t): t is Track => Boolean(t));
        if (list.length > 0) return list;
      }
    }
    return tracks;
  }, [queueSourceId, tracks, favorites, recentlyPlayed, allPlaylists]);

  stateRef.current = { queueTracks, currentTrackId, shuffle, repeatMode };

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  // Persist user preferences to localStorage
  useEffect(() => {
    savePersistedState({
      favorites,
      recentlyPlayed,
      customPlaylists,
      volume,
      muted,
      shuffle,
      repeatMode,
      lastTrackId: currentTrackId,
      eq,
    });
  }, [favorites, recentlyPlayed, customPlaylists, volume, muted, shuffle, repeatMode, currentTrackId, eq]);

  const playTrackInternal = useCallback(
    async (track: Track, sourceId: string | null, label: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      setCurrentTrackId(track.id);
      setQueueSourceId(sourceId);
      setQueueLabel(label);
      setRecentlyPlayed((prev) => pushRecentTrack(prev, track.id));
      setCurrentTime(0);
      setDuration(track.duration);
      setIsLoading(true);
      try {
        await engine.play(track);
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        showToast('Audio playback paused by browser. Click Play to resume.');
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  // Initialize HTML5 Audio + Web Audio Engine once
  useEffect(() => {
    const engine = new SonoraAudioEngine();
    engineRef.current = engine;
    engine.setVolume(volume, muted);
    engine.applyEq(eq);

    const audio = engine.audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);
    const onError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      showToast('Could not load this audio track. Please try another.');
    };
    const onEnded = () => {
      const { queueTracks: qt, currentTrackId: cid, shuffle: sh, repeatMode: rm } = stateRef.current;
      const idx = qt.findIndex((t) => t.id === cid);
      const nextIdx = getNextTrackIndex({
        currentIndex: idx >= 0 ? idx : 0,
        queueLength: qt.length,
        shuffle: sh,
        repeatMode: rm,
        fromAutoEnd: true,
      });
      if (nextIdx === null) {
        setIsPlaying(false);
        return;
      }
      const nextTrack = qt[nextIdx];
      if (!nextTrack) return;
      if (rm === 'one') {
        engine.seek(0);
        void engine.play(nextTrack).catch(() => {});
      } else {
        setCurrentTrackId(nextTrack.id);
        setRecentlyPlayed((prev) => pushRecentTrack(prev, nextTrack.id));
        setCurrentTime(0);
        setDuration(nextTrack.duration);
        void engine.play(nextTrack).catch(() => setIsPlaying(false));
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      engine.destroy();
      engineRef.current = null;
      localAudioUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      localAudioUrlsRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync volume & mute
  useEffect(() => {
    engineRef.current?.setVolume(volume, muted);
  }, [volume, muted]);

  // Sync live 3-band EQ
  useEffect(() => {
    engineRef.current?.applyEq(eq);
  }, [eq]);

  const handleTogglePlay = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      setIsLoading(true);
      try {
        await engine.play(currentTrack);
        setRecentlyPlayed((prev) => pushRecentTrack(prev, currentTrack.id));
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        showToast('Playback was interrupted. Please click Play again.');
      } finally {
        setIsLoading(false);
      }
    }
  }, [isPlaying, currentTrack, showToast]);

  const handleNext = useCallback(() => {
    const idx = queueTracks.findIndex((t) => t.id === currentTrackId);
    const nextIdx = getNextTrackIndex({
      currentIndex: idx >= 0 ? idx : 0,
      queueLength: queueTracks.length,
      shuffle,
      repeatMode,
      fromAutoEnd: false,
    });
    if (nextIdx === null) return;
    const next = queueTracks[nextIdx];
    if (next) void playTrackInternal(next, queueSourceId, queueLabel);
  }, [queueTracks, currentTrackId, shuffle, repeatMode, queueSourceId, queueLabel, playTrackInternal]);

  const handlePrev = useCallback(() => {
    const idx = queueTracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = getPrevTrackIndex({
      currentIndex: idx >= 0 ? idx : 0,
      queueLength: queueTracks.length,
      currentTime,
    });
    if (prevIdx === null) return;
    if (currentTime > 3 && engineRef.current) {
      engineRef.current.seek(0);
      setCurrentTime(0);
      return;
    }
    const prev = queueTracks[prevIdx];
    if (prev) void playTrackInternal(prev, queueSourceId, queueLabel);
  }, [queueTracks, currentTrackId, currentTime, queueSourceId, queueLabel, playTrackInternal]);

  const handleSeek = useCallback((seconds: number) => {
    engineRef.current?.seek(seconds);
    setCurrentTime(seconds);
  }, []);

  const handleVolumeChange = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolume(clamped);
    if (clamped > 0 && muted) setMuted(false);
  }, [muted]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const handleToggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => cycleRepeatMode(prev));
  }, []);

  const handleToggleFavorite = useCallback((trackId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(trackId);
      showToast(exists ? 'Removed from Liked Songs' : 'Saved to Liked Songs');
      return toggleIdInList(prev, trackId);
    });
  }, [showToast]);

  const handleCreatePlaylist = useCallback(
    (name: string, description: string) => {
      const palette = CUSTOM_PALETTES[customPlaylists.length % CUSTOM_PALETTES.length];
      const newPlaylist: Playlist = {
        id: `custom-${Date.now()}`,
        name,
        description,
        category: 'Custom',
        trackIds: [],
        artwork: { ...palette, subtitle: 'PLAYLIST' },
        isCustom: true,
        createdAt: Date.now(),
      };
      setCustomPlaylists((prev) => [...prev, newPlaylist]);
      setActivePlaylistId(newPlaylist.id);
      setActiveView('playlist');
      showToast(`Created playlist "${name}"`);
    },
    [customPlaylists.length, showToast]
  );

  const handleDeletePlaylist = useCallback(
    (playlistId: string) => {
      const target = customPlaylists.find((p) => p.id === playlistId);
      if (!target) return;
      setCustomPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      if (activePlaylistId === playlistId) {
        setActivePlaylistId(null);
        setActiveView('library');
      }
      showToast(`Deleted playlist "${target.name}"`);
    },
    [customPlaylists, activePlaylistId, showToast]
  );

  const handleAddToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const target = allPlaylists.find((p) => p.id === playlistId);
      if (!target) return;
      if (target.isCustom) {
        setCustomPlaylists((prev) => addTrackToPlaylist(prev, playlistId, trackId));
        showToast(`Added to "${target.name}"`);
      } else {
        // Clone built-in playlist customization cleanly as a quick user message
        if (target.trackIds.includes(trackId)) {
          showToast(`Already in "${target.name}"`);
        } else {
          showToast(`Built-in playlists are curated — add to a custom playlist instead.`);
        }
      }
    },
    [allPlaylists, showToast]
  );

  const handleRemoveFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setCustomPlaylists((prev) => removeTrackFromPlaylist(prev, playlistId, trackId));
      showToast('Removed track from playlist');
    },
    [showToast]
  );

  const handleImportAudio = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length === 0) return;
      const imported: Track[] = files.map((file, idx) => {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const url = URL.createObjectURL(file);
        localAudioUrlsRef.current.push(url);
        return {
          id: `local-${Date.now()}-${idx}`,
          title: cleanTitle || 'Imported Track',
          artist: 'Local Library',
          album: 'Imported Audio',
          category: 'Chill Vibes',
          duration: 180,
          year: new Date().getFullYear(),
          localAudioUrl: url,
          isLocal: true,
          artwork: {
            ...CUSTOM_PALETTES[idx % CUSTOM_PALETTES.length],
            subtitle: 'LOCAL',
          },
          synth: INITIAL_TRACKS[0].synth,
        };
      });
      setTracks((prev) => [...imported, ...prev]);
      showToast(`Imported ${imported.length} audio ${imported.length === 1 ? 'file' : 'files'}`);
      void playTrackInternal(imported[0], null, 'Playing local audio');
      e.target.value = '';
    },
    [playTrackInternal]
  );

  const handleNavigate = useCallback((view: NavView, playlistId?: string) => {
    setActiveView(view);
    if (view === 'playlist' && playlistId) {
      setActivePlaylistId(playlistId);
    } else if (view !== 'playlist') {
      setActivePlaylistId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePlayPlaylist = useCallback(
    (playlistId: string) => {
      const pl = allPlaylists.find((p) => p.id === playlistId);
      if (!pl || pl.trackIds.length === 0) {
        showToast('This playlist is empty. Add tracks from the library.');
        return;
      }
      if (queueSourceId === playlistId && isPlaying) {
        engineRef.current?.pause();
        setIsPlaying(false);
        return;
      }
      const firstTrack = tracks.find((t) => t.id === pl.trackIds[0]);
      if (firstTrack) {
        void playTrackInternal(firstTrack, pl.id, `Playing from ${pl.name}`);
      }
    },
    [allPlaylists, tracks, queueSourceId, isPlaying, playTrackInternal, showToast]
  );

  const handleSortChange = useCallback((key: SortKey) => {
    setSortKey((prevKey) => {
      if (prevKey === key) {
        setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
        return key;
      }
      setSortDirection('asc');
      return key;
    });
  }, []);

  const getFrequencyLevels = useCallback(
    (count = 16) => engineRef.current?.getFrequencyLevels(count) ?? Array.from({ length: count }, () => 0.16),
    []
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = Boolean(
        target?.closest(
          'input, textarea, select, button, a, summary, [contenteditable="true"], [role="button"], [role="slider"]'
        )
      );

      if (e.key === 'Escape') {
        setEqOpen(false);
        setQueueOpen(false);
        setFullscreenOpen(false);
        setPlaylistModalOpen(false);
        return;
      }
      if (isTyping) return;

      if (e.code === 'Space') {
        e.preventDefault();
        void handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSeek(Math.min(duration, currentTime + 5));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSeek(Math.max(0, currentTime - 5));
      } else if (e.key.toLowerCase() === 'm') {
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleSeek, handleToggleMute, currentTime, duration]);

  // Derived view lists
  const visibleLibraryTracks = useMemo(() => {
    const filtered = filterTracks(tracks, searchQuery, selectedCategory);
    return sortTracks(filtered, sortKey, sortDirection);
  }, [tracks, searchQuery, selectedCategory, sortKey, sortDirection]);

  const likedTracks = useMemo(() => {
    const filtered = tracks.filter((t) => favorites.includes(t.id));
    return sortTracks(filterTracks(filtered, searchQuery), sortKey, sortDirection);
  }, [tracks, favorites, searchQuery, sortKey, sortDirection]);

  const recentTracks = useMemo(() => {
    const list = recentlyPlayed
      .map((id) => tracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));
    return filterTracks(list, searchQuery);
  }, [tracks, recentlyPlayed, searchQuery]);

  const playlistTracks = useMemo(() => {
    if (!activePlaylist) return [];
    const list = activePlaylist.trackIds
      .map((id) => tracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));
    return sortTracks(filterTracks(list, searchQuery), sortKey, sortDirection);
  }, [activePlaylist, tracks, searchQuery, sortKey, sortDirection]);

  const playlistCategories = useMemo(() => {
    const hasCustom = customPlaylists.length > 0;
    return hasCustom ? [...PLAYLIST_CATEGORIES, 'Custom'] : PLAYLIST_CATEGORIES;
  }, [customPlaylists.length]);

  const showMiniBar = activeView !== 'home';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#050706] text-[#E8F5E9]">
      {/* Hidden local audio file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        onChange={handleImportAudio}
        className="hidden"
        aria-label="Import local audio files"
      />

      {/* Atmospheric blurred album background (matching attached crystal aesthetic) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="ambient-drift absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full blur-[130px]"
          style={{ background: currentTrack.artwork.secondary }}
        />
        <div
          className="ambient-drift absolute right-0 top-12 h-[480px] w-[540px] rounded-full blur-[140px]"
          style={{ background: `${currentTrack.artwork.highlight}33`, animationDelay: '-4s' }}
        />
        <div
          className="absolute bottom-[-120px] left-[28%] h-[420px] w-[620px] rounded-full blur-[150px] opacity-25"
          style={{ background: currentTrack.artwork.accent }}
        />
        <div className="absolute inset-0 bg-[#050706]/58" />
      </div>

      {/* Left vertical navigation rail (desktop) + compact bottom bar (mobile) */}
      <Sidebar
        activeView={activeView}
        activePlaylistId={activePlaylistId}
        playlists={allPlaylists}
        likedCount={favorites.length}
        onNavigate={handleNavigate}
        onCreatePlaylist={() => setPlaylistModalOpen(true)}
      />

      {/* Main Content Area */}
      <main
        className={`relative z-10 min-h-screen md:pl-[96px] ${
          showMiniBar ? 'pb-40 md:pb-28' : 'pb-24 md:pb-12'
        }`}
      >
        <div className="mx-auto max-w-[1280px] px-4 pt-5 sm:px-6 lg:px-10 lg:pt-7 space-y-8">
          {/* Top Header */}
          <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 md:hidden">
                <SonoraLogo className="h-8 w-8" />
                <span className="font-display text-sm font-bold tracking-[0.2em] text-[#E8F5E9]">
                  SONORA
                </span>
              </div>
              <div className="hidden md:block">
                <h1 className="font-display text-xl lg:text-2xl font-bold tracking-tight text-[#E8F5E9]">
                  Your Music, Your Atmosphere.
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setPlaylistModalOpen(true)}
                aria-label="Create playlist"
                className="crystal-btn flex md:hidden h-10 w-10 items-center justify-center rounded-full text-[#A5FF80]"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {/* Live Search input */}
              <div className="relative flex-1 sm:w-64 md:w-72 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#94A39A]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeView === 'home' && e.target.value.trim().length > 0) {
                      setActiveView('search');
                    }
                  }}
                  placeholder="Search songs or artists"
                  aria-label="Search songs or artists"
                  className="w-full rounded-full border border-[#263A2C] bg-[#101B15]/72 py-2 pl-10 pr-9 text-sm text-[#E8F5E9] placeholder-[#94A39A]/80 backdrop-blur-xl transition-colors focus:border-[#39FF14]/65 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#94A39A] hover:text-[#E8F5E9]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Import local audio */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="crystal-btn inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-[#E8F5E9] whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5 text-[#A5FF80]" />
                <span>Import Audio</span>
              </button>

              {/* New playlist button */}
              <button
                type="button"
                onClick={() => setPlaylistModalOpen(true)}
                className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full bg-[#39FF14] px-4 text-xs font-semibold text-[#050706] whitespace-nowrap shrink-0 transition-transform hover:scale-105 active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>New Playlist</span>
              </button>
            </div>
          </header>

          {/* View: HOME */}
          {activeView === 'home' && (
            <div className="space-y-10">
              <CrystalPlayerHero
                track={currentTrack}
                sourceLabel={queueLabel}
                isPlaying={isPlaying}
                isLoading={isLoading}
                currentTime={currentTime}
                duration={duration}
                volume={volume}
                muted={muted}
                shuffle={shuffle}
                repeatMode={repeatMode}
                isFavorite={favorites.includes(currentTrack.id)}
                playlists={allPlaylists}
                getFrequencyLevels={getFrequencyLevels}
                onTogglePlay={() => void handleTogglePlay()}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={handleSeek}
                onVolumeChange={handleVolumeChange}
                onToggleMute={handleToggleMute}
                onToggleShuffle={handleToggleShuffle}
                onCycleRepeat={handleCycleRepeat}
                onToggleFavorite={handleToggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
                onOpenEq={() => setEqOpen(true)}
                onOpenQueue={() => setQueueOpen(true)}
                onExpand={() => setFullscreenOpen(true)}
              />

              <PlaylistGrid
                playlists={allPlaylists}
                activePlaylistId={activePlaylistId}
                currentTrackPlaylistId={queueSourceId}
                isPlaying={isPlaying}
                categories={playlistCategories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onOpenPlaylist={(id) => handleNavigate('playlist', id)}
                onPlayPlaylist={handlePlayPlaylist}
              />

              <section aria-labelledby="library-preview-heading" className="space-y-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h3 id="library-preview-heading" className="font-display text-2xl font-bold tracking-tight text-[#E8F5E9]">
                      Your Library
                    </h3>
                    <p className="mt-1 text-sm text-[#94A39A]">
                      {visibleLibraryTracks.length} playable tracks · Real stereo audio playback
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('library')}
                    className="text-xs font-medium text-[#A5FF80] hover:underline whitespace-nowrap shrink-0"
                  >
                    View all tracks
                  </button>
                </div>

                <TrackList
                  tracks={visibleLibraryTracks.slice(0, 8)}
                  currentTrackId={currentTrack.id}
                  isPlaying={isPlaying}
                  favorites={favorites}
                  playlists={allPlaylists}
                  sortKey={sortKey}
                  sortDirection={sortDirection}
                  onSortChange={handleSortChange}
                  onPlayTrack={(t) => {
                    if (t.id === currentTrack.id) {
                      void handleTogglePlay();
                    } else {
                      void playTrackInternal(t, null, 'Playing from library');
                    }
                  }}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              </section>
            </div>
          )}

          {/* View: SEARCH / DISCOVER */}
          {activeView === 'search' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#E8F5E9]">
                  Discover
                </h2>
                <p className="mt-1 text-sm text-[#94A39A]">
                  {searchQuery
                    ? `Showing results for "${searchQuery}"`
                    : 'Browse by mood, genre, artist, or playlist.'}
                </p>
              </div>

              <PlaylistGrid
                playlists={allPlaylists}
                activePlaylistId={activePlaylistId}
                currentTrackPlaylistId={queueSourceId}
                isPlaying={isPlaying}
                categories={playlistCategories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onOpenPlaylist={(id) => handleNavigate('playlist', id)}
                onPlayPlaylist={handlePlayPlaylist}
              />

              <section className="space-y-4">
                <h3 className="font-display text-xl font-bold text-[#E8F5E9]">
                  Songs ({visibleLibraryTracks.length})
                </h3>
                <TrackList
                  tracks={visibleLibraryTracks}
                  currentTrackId={currentTrack.id}
                  isPlaying={isPlaying}
                  favorites={favorites}
                  playlists={allPlaylists}
                  sortKey={sortKey}
                  sortDirection={sortDirection}
                  emptyMessage={`No songs match "${searchQuery}". Try clearing your search or switching category.`}
                  emptyActionLabel="Reset filters"
                  onEmptyAction={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  onSortChange={handleSortChange}
                  onPlayTrack={(t) => {
                    if (t.id === currentTrack.id) {
                      void handleTogglePlay();
                    } else {
                      void playTrackInternal(t, null, 'Playing from search');
                    }
                  }}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              </section>
            </div>
          )}

          {/* View: LIBRARY */}
          {activeView === 'library' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#E8F5E9]">
                    My Library
                  </h2>
                  <p className="mt-1 text-sm text-[#94A39A] font-mono-num">
                    {tracks.length} songs · {allPlaylists.length} playlists · {formatTotalDuration(tracks)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {PLAYLIST_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#39FF14] text-[#050706]'
                            : 'border border-[#263A2C] bg-[#17251C]/70 text-[#94A39A] hover:text-[#E8F5E9]'
                        }`}
                      >
                        {cat === 'Acoustic Collection'
                          ? 'Acoustic'
                          : cat === 'Electronic Energy'
                          ? 'Electronic'
                          : cat === 'Lo-Fi Sessions'
                          ? 'Lo-Fi'
                          : cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <TrackList
                tracks={visibleLibraryTracks}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                favorites={favorites}
                playlists={allPlaylists}
                sortKey={sortKey}
                sortDirection={sortDirection}
                emptyMessage="No tracks match your current filter."
                emptyActionLabel="Show all tracks"
                onEmptyAction={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                onSortChange={handleSortChange}
                onPlayTrack={(t) => {
                  if (t.id === currentTrack.id) {
                    void handleTogglePlay();
                  } else {
                    void playTrackInternal(t, null, 'Playing from library');
                  }
                }}
                onToggleFavorite={handleToggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
              />
            </div>
          )}

          {/* View: LIKED SONGS */}
          {activeView === 'liked' && (
            <div className="space-y-6">
              <div className="crystal-panel flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#39FF14] to-[#0f3d21] shadow-[0_12px_32px_rgba(57,255,20,0.28)]">
                    <Heart className="h-9 w-9 fill-[#050706] text-[#050706]" />
                  </div>
                  <div>
                    <p className="text-xs font-medium tracking-[0.18em] text-[#A5FF80] uppercase">
                      Collection
                    </p>
                    <h2 className="font-display text-3xl font-bold text-[#E8F5E9]">
                      Favorite Songs
                    </h2>
                    <p className="mt-1 text-sm text-[#94A39A] font-mono-num">
                      {likedTracks.length} {likedTracks.length === 1 ? 'track' : 'tracks'} · {formatTotalDuration(likedTracks)}
                    </p>
                  </div>
                </div>
                {likedTracks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void playTrackInternal(likedTracks[0], 'liked', 'Playing from Liked Songs')}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#39FF14] px-6 text-sm font-semibold text-[#050706] transition-transform hover:scale-105 active:scale-95"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Play Favorites
                  </button>
                )}
              </div>

              <TrackList
                tracks={likedTracks}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                favorites={favorites}
                playlists={allPlaylists}
                sortKey={sortKey}
                sortDirection={sortDirection}
                emptyMessage="You have not liked any songs yet. Tap the heart icon on any track to save it here."
                emptyActionLabel="Browse library"
                onEmptyAction={() => handleNavigate('library')}
                onSortChange={handleSortChange}
                onPlayTrack={(t) => {
                  if (t.id === currentTrack.id) {
                    void handleTogglePlay();
                  } else {
                    void playTrackInternal(t, 'liked', 'Playing from Liked Songs');
                  }
                }}
                onToggleFavorite={handleToggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
              />
            </div>
          )}

          {/* View: RECENTLY PLAYED */}
          {activeView === 'recent' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#263A2C] bg-[#17251C]">
                    <Clock className="h-6 w-6 text-[#A5FF80]" />
                  </div>
                  <div>
                    <h2 className="font-display text-3xl font-bold tracking-tight text-[#E8F5E9]">
                      Recently Played
                    </h2>
                    <p className="text-sm text-[#94A39A]">
                      Your latest listening history saved locally.
                    </p>
                  </div>
                </div>
                {recentlyPlayed.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRecentlyPlayed([]);
                      showToast('Cleared listening history');
                    }}
                    className="crystal-btn rounded-full px-4 py-2 text-xs font-medium text-[#94A39A] hover:text-[#E8F5E9]"
                  >
                    Clear History
                  </button>
                )}
              </div>

              <TrackList
                tracks={recentTracks}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                favorites={favorites}
                playlists={allPlaylists}
                sortKey="default"
                sortDirection="asc"
                emptyMessage="Songs you play will appear here automatically."
                emptyActionLabel="Start listening"
                onEmptyAction={() => {
                  handleNavigate('home');
                  void playTrackInternal(tracks[0], null, 'Playing from library');
                }}
                onSortChange={() => {}}
                onPlayTrack={(t) => {
                  if (t.id === currentTrack.id) {
                    void handleTogglePlay();
                  } else {
                    void playTrackInternal(t, 'recent', 'Playing from Recently Played');
                  }
                }}
                onToggleFavorite={handleToggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
              />
            </div>
          )}

          {/* View: PLAYLIST DETAIL */}
          {activeView === 'playlist' && activePlaylist && (
            <div className="space-y-6">
              <div className="crystal-panel flex flex-col gap-6 rounded-3xl p-6 sm:flex-row sm:items-end">
                <div className="w-36 sm:w-44 shrink-0">
                  <AlbumArtwork
                    artwork={activePlaylist.artwork}
                    title={activePlaylist.name}
                    size="hero"
                    showLabel
                  />
                </div>
                <div className="flex-1 space-y-3">
                  <p className="text-xs font-medium tracking-[0.18em] text-[#A5FF80] uppercase">
                    {activePlaylist.isCustom ? 'Custom Playlist' : activePlaylist.category}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#E8F5E9]">
                    {activePlaylist.name}
                  </h2>
                  <p className="max-w-xl text-sm text-[#94A39A] leading-relaxed">
                    {activePlaylist.description}
                  </p>
                  <p className="font-mono-num text-xs text-[#94A39A]">
                    {playlistTracks.length} {playlistTracks.length === 1 ? 'track' : 'tracks'} · {formatTotalDuration(playlistTracks)}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handlePlayPlaylist(activePlaylist.id)}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#39FF14] px-6 text-sm font-semibold text-[#050706] transition-transform hover:scale-105 active:scale-95"
                    >
                      {isPlaying && queueSourceId === activePlaylist.id ? (
                        <>
                          <Pause className="h-4 w-4 fill-current" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 fill-current" />
                          Play Playlist
                        </>
                      )}
                    </button>

                    {activePlaylist.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeletePlaylist(activePlaylist.id)}
                        className="crystal-btn inline-flex h-11 items-center gap-2 rounded-full px-4 text-xs font-medium text-rose-300 hover:border-rose-400/50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Playlist
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <TrackList
                tracks={playlistTracks}
                currentTrackId={currentTrack.id}
                isPlaying={isPlaying}
                favorites={favorites}
                playlists={allPlaylists}
                sortKey={sortKey}
                sortDirection={sortDirection}
                removablePlaylistId={activePlaylist.isCustom ? activePlaylist.id : undefined}
                emptyMessage="This playlist is empty. Open any song's menu to add tracks here."
                emptyActionLabel="Browse library"
                onEmptyAction={() => handleNavigate('library')}
                onSortChange={handleSortChange}
                onPlayTrack={(t) => {
                  if (t.id === currentTrack.id) {
                    void handleTogglePlay();
                  } else {
                    void playTrackInternal(t, activePlaylist.id, `Playing from ${activePlaylist.name}`);
                  }
                }}
                onToggleFavorite={handleToggleFavorite}
                onAddToPlaylist={handleAddToPlaylist}
                onRemoveFromPlaylist={handleRemoveFromPlaylist}
              />
            </div>
          )}
        </div>
      </main>

      {/* Persistent mini player bar when away from Home */}
      {showMiniBar && (
        <BottomMiniBar
          track={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          muted={muted}
          isFavorite={favorites.includes(currentTrack.id)}
          onTogglePlay={() => void handleTogglePlay()}
          onPrev={handlePrev}
          onNext={handleNext}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          onToggleFavorite={handleToggleFavorite}
          onOpenQueue={() => setQueueOpen(true)}
          onExpand={() => setFullscreenOpen(true)}
        />
      )}

      {/* Modals & Drawers */}
      <EqualizerPanel
        open={eqOpen}
        eq={eq}
        onClose={() => setEqOpen(false)}
        onChangeEq={setEq}
      />

      <QueuePanel
        open={queueOpen}
        tracks={queueTracks}
        currentTrackId={currentTrack.id}
        isPlaying={isPlaying}
        queueLabel={queueLabel}
        onClose={() => setQueueOpen(false)}
        onPlayTrack={(t) => {
          void playTrackInternal(t, queueSourceId, queueLabel);
        }}
      />

      <PlaylistModal
        open={playlistModalOpen}
        existingNames={allPlaylists.map((p) => p.name)}
        onClose={() => setPlaylistModalOpen(false)}
        onCreate={handleCreatePlaylist}
      />

      <FullscreenPlayer
        open={fullscreenOpen}
        track={currentTrack}
        sourceLabel={queueLabel}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        muted={muted}
        shuffle={shuffle}
        repeatMode={repeatMode}
        isFavorite={favorites.includes(currentTrack.id)}
        getFrequencyLevels={getFrequencyLevels}
        onClose={() => setFullscreenOpen(false)}
        onTogglePlay={() => void handleTogglePlay()}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onToggleShuffle={handleToggleShuffle}
        onCycleRepeat={handleCycleRepeat}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#A5FF80]/35 bg-[#0c1410]/94 px-5 py-2.5 text-xs font-medium text-[#E8F5E9] shadow-2xl backdrop-blur-xl ${
            showMiniBar ? 'bottom-36 md:bottom-24' : 'bottom-20 md:bottom-6'
          }`}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
