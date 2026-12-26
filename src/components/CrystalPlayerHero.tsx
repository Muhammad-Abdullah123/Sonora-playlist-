import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Heart,
  ListMusic,
  Loader2,
  Maximize2,
  MoreHorizontal,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Playlist, RepeatMode, Track } from '../types/music';
import { formatTime } from '../utils/musicLogic';
import { AlbumArtwork } from './AlbumArtwork';

interface CrystalPlayerHeroProps {
  track: Track;
  sourceLabel: string;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  isFavorite: boolean;
  playlists: Playlist[];
  getFrequencyLevels: (count?: number) => number[];
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onOpenEq: () => void;
  onOpenQueue: () => void;
  onExpand: () => void;
}

export function CrystalPlayerHero({
  track,
  sourceLabel,
  isPlaying,
  isLoading,
  currentTime,
  duration,
  volume,
  muted,
  shuffle,
  repeatMode,
  isFavorite,
  playlists,
  getFrequencyLevels,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
  onAddToPlaylist,
  onOpenEq,
  onOpenQueue,
  onExpand,
}: CrystalPlayerHeroProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [eqLevels, setEqLevels] = useState<number[]>([0.45, 0.9, 0.65, 0.35]);

  useEffect(() => {
    setMenuOpen(false);
  }, [track.id]);

  // Smooth real-frequency visualizer bars while playing
  useEffect(() => {
    if (!isPlaying) {
      setEqLevels([0.32, 0.55, 0.4, 0.25]);
      return;
    }
    let rafId = 0;
    let lastUpdate = 0;
    const tick = (now: number) => {
      if (now - lastUpdate > 95) {
        const levels = getFrequencyLevels(4);
        const hasSignal = levels.some((v) => v > 0.18);
        setEqLevels(
          hasSignal
            ? levels
            : [
                0.35 + Math.sin(now * 0.008) * 0.28 + 0.18,
                0.55 + Math.cos(now * 0.011) * 0.32 + 0.12,
                0.45 + Math.sin(now * 0.009 + 1.2) * 0.3 + 0.15,
                0.3 + Math.cos(now * 0.007 + 2.1) * 0.24 + 0.15,
              ]
        );
        lastUpdate = now;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, getFrequencyLevels]);

  const effectiveDuration = duration > 0 ? duration : track.duration;
  const progressPct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const effectiveVolume = muted ? 0 : volume;
  const volumePct = Math.round(effectiveVolume * 100);

  return (
    <section
      aria-label="Now playing"
      className="crystal-panel relative overflow-hidden rounded-[28px] p-4 sm:p-5 lg:p-6"
    >
      {/* Subtle inner tint from active album palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-[90px] opacity-35"
        style={{ background: track.artwork.secondary }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-12 h-72 w-72 rounded-full blur-[100px] opacity-20"
        style={{ background: track.artwork.accent }}
      />

      <div className="relative z-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(280px,380px)_1fr] lg:gap-10">
        {/* Left: Full crystal-framed album artwork */}
        <div className="relative aspect-square w-full max-w-[380px] mx-auto lg:mx-0">
          <AlbumArtwork
            artwork={track.artwork}
            title={track.title}
            size="fill"
            showLabel
            className="rounded-[22px]"
          />
        </div>

        {/* Right: Metadata, seek bar, hero transport & crystal volume pill */}
        <div className="flex flex-col justify-between gap-6 py-1 lg:pr-4">
          {/* Top row: playing indicator + title/artist + heart & more */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2.5 text-xs font-medium tracking-[0.14em] text-[#E8F5E9]/72">
                <div className="flex h-4 items-end gap-[3px]" aria-hidden="true">
                  {eqLevels.map((lvl, idx) => (
                    <span
                      key={idx}
                      className="w-[3px] rounded-full bg-[#39FF14] transition-transform duration-100"
                      style={{
                        height: '16px',
                        transform: `scaleY(${Math.max(0.22, Math.min(1, lvl))})`,
                        transformOrigin: 'bottom center',
                      }}
                    />
                  ))}
                </div>
                <span className="truncate uppercase">{sourceLabel}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.8rem] font-bold leading-[1.08] tracking-tight text-[#E8F5E9] truncate">
                {track.title}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-base sm:text-lg text-[#E8F5E9]/82">
                <span className="truncate">{track.artist}</span>
                {track.verified && (
                  <BadgeCheck className="h-5 w-5 shrink-0 fill-[#39FF14] text-[#050706]" aria-label="Verified artist" />
                )}
                <span className="hidden sm:inline text-[#94A39A]" aria-hidden="true">·</span>
                <span className="hidden sm:inline truncate text-sm text-[#94A39A]">{track.album}</span>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleFavorite(track.id)}
                aria-label={isFavorite ? `Remove ${track.title} from liked songs` : `Add ${track.title} to liked songs`}
                aria-pressed={isFavorite}
                className="crystal-btn flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                <Heart
                  className={`h-5 w-5 transition-colors ${
                    isFavorite ? 'fill-[#39FF14] text-[#39FF14]' : 'text-[#E8F5E9]'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="More options and add to playlist"
                aria-expanded={menuOpen}
                className="crystal-btn flex h-11 w-11 items-center justify-center rounded-full text-[#E8F5E9] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                <MoreHorizontal className="h-5 w-5" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-13 z-30 w-56 rounded-2xl border border-[#263A2C] bg-[#0c1410]/96 p-2 shadow-2xl backdrop-blur-2xl"
                >
                  <p className="px-3 py-1.5 text-xs font-medium text-[#94A39A]">Add to playlist</p>
                  <div className="max-h-52 overflow-y-auto">
                    {playlists.map((pl) => {
                      const exists = pl.trackIds.includes(track.id);
                      return (
                        <button
                          key={pl.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onAddToPlaylist(pl.id, track.id);
                            setMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[#E8F5E9] hover:bg-white/8 transition-colors"
                        >
                          <span className="truncate">{pl.name}</span>
                          {exists && <span className="text-xs text-[#39FF14]">Added</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Seek progress bar */}
          <div className="space-y-2">
            <div className="relative flex h-5 items-center">
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progressPct}%`,
                    background: 'linear-gradient(90deg, #4ae3d6 0%, #1CFF78 65%, #39FF14 100%)',
                  }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={effectiveDuration}
                step={0.1}
                value={Math.min(currentTime, effectiveDuration)}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek playback position"
                className="sonora-range absolute inset-0 h-full w-full"
              />
            </div>
            <div className="font-mono-num flex items-center justify-between text-xs text-[#E8F5E9]/78">
              <span data-testid="player-current-time">{formatTime(currentTime)}</span>
              <span data-testid="player-duration">{formatTime(effectiveDuration)}</span>
            </div>
          </div>

          {/* Transport controls row with large centered white circular Play/Pause */}
          <div className="flex items-center justify-center gap-5 sm:gap-8">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
              aria-pressed={shuffle}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                shuffle ? 'text-[#39FF14]' : 'text-[#94A39A] hover:text-[#E8F5E9]'
              }`}
            >
              <Shuffle className="h-5 w-5" />
              {shuffle && (
                <span className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-[#39FF14]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="flex h-12 w-12 items-center justify-center rounded-full text-[#E8F5E9] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#39FF14]"
            >
              <SkipBack className="h-7 w-7 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              data-testid="hero-play-toggle"
              className="flex h-[74px] w-[74px] sm:h-[82px] sm:w-[82px] items-center justify-center rounded-full bg-[#E8F5E9] text-[#050706] shadow-[0_0_32px_rgba(232,245,233,0.28)] transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#39FF14] focus-visible:outline-offset-4"
            >
              {isLoading ? (
                <Loader2 className="h-8 w-8 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-9 w-9 fill-current" />
              ) : (
                <Play className="h-9 w-9 translate-x-0.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next track"
              className="flex h-12 w-12 items-center justify-center rounded-full text-[#E8F5E9] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#39FF14]"
            >
              <SkipForward className="h-7 w-7 fill-current" />
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              aria-label={`Repeat mode: ${repeatMode}`}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                repeatMode !== 'off' ? 'text-[#39FF14]' : 'text-[#94A39A] hover:text-[#E8F5E9]'
              }`}
            >
              {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
              {repeatMode !== 'off' && (
                <span className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-[#39FF14]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Recessed crystal bottom control pill: Volume + EQ + Queue + Fullscreen */}
          <div className="crystal-pill flex items-center justify-between gap-4 rounded-full px-5 py-3">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted || volume === 0 ? 'Unmute audio' : 'Mute audio'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#E8F5E9]/85 hover:text-[#39FF14] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                {muted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>

              <div className="relative flex flex-1 max-w-[420px] items-center h-5">
                <div className="h-[4px] w-full overflow-hidden rounded-full bg-white/18">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${volumePct}%`,
                      background: 'linear-gradient(90deg, #4ae3d6 0%, #E8F5E9 100%)',
                    }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  aria-label="Volume"
                  className="sonora-range absolute inset-0 h-full w-full"
                />
              </div>

              <span className="hidden sm:inline font-mono-num text-xs text-[#94A39A] w-9">
                {volumePct}%
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenEq}
                aria-label="Open equalizer"
                title="Equalizer"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9]/80 hover:bg-white/10 hover:text-[#39FF14] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                <SlidersHorizontal className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={onOpenQueue}
                aria-label="Open play queue"
                title="Queue"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9]/80 hover:bg-white/10 hover:text-[#39FF14] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                <ListMusic className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={onExpand}
                aria-label="Open fullscreen player"
                title="Expand player"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9]/80 hover:bg-white/10 hover:text-[#39FF14] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                <Maximize2 className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
