import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Heart,
  Minimize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { RepeatMode, Track } from '../types/music';
import { formatTime } from '../utils/musicLogic';
import { AlbumArtwork } from './AlbumArtwork';

interface FullscreenPlayerProps {
  open: boolean;
  track: Track;
  sourceLabel: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  isFavorite: boolean;
  getFrequencyLevels: (count?: number) => number[];
  onClose: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
}

export function FullscreenPlayer({
  open,
  track,
  sourceLabel,
  isPlaying,
  currentTime,
  duration,
  volume,
  muted,
  shuffle,
  repeatMode,
  isFavorite,
  getFrequencyLevels,
  onClose,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
}: FullscreenPlayerProps) {
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 16 }, () => 0.25));

  useEffect(() => {
    if (!open || !isPlaying) {
      setBars(Array.from({ length: 16 }, (_, i) => 0.18 + (i % 4) * 0.06));
      return;
    }
    let rafId = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 85) {
        const freq = getFrequencyLevels(16);
        const hasSignal = freq.some((v) => v > 0.18);
        setBars(
          hasSignal
            ? freq
            : Array.from({ length: 16 }, (_, i) =>
                Math.max(0.18, Math.min(0.95, 0.45 + 0.35 * Math.sin(now * 0.007 + i * 0.6)))
              )
        );
        last = now;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, isPlaying, getFrequencyLevels]);

  if (!open) return null;

  const effectiveDuration = duration > 0 ? duration : track.duration;
  const pct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const effVol = muted ? 0 : volume;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Expanded music player"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#050706] p-6 sm:p-10"
    >
      {/* Immersive atmospheric gradient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(65% 65% at 25% 30%, ${track.artwork.secondary} 0%, #050706 72%), radial-gradient(50% 50% at 85% 75%, ${track.artwork.accent}28 0%, transparent 70%)`,
        }}
      />

      {/* Top row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="text-xs font-medium tracking-[0.2em] text-[#94A39A] uppercase">
          {sourceLabel}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close expanded player"
          className="crystal-btn flex h-11 w-11 items-center justify-center rounded-full text-[#E8F5E9]"
        >
          <Minimize2 className="h-5 w-5" />
        </button>
      </div>

      {/* Center showcase */}
      <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-[380px_1fr] lg:gap-14">
        <div className="mx-auto w-full max-w-[320px] sm:max-w-[380px]">
          <AlbumArtwork
            artwork={track.artwork}
            title={track.title}
            size="hero"
            showLabel
            spinning={false}
          />
        </div>

        <div className="space-y-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#E8F5E9]">
                {track.title}
              </h2>
              <p className="mt-2 flex items-center gap-2 text-lg text-[#94A39A]">
                <span>{track.artist}</span>
                {track.verified && <BadgeCheck className="h-5 w-5 fill-[#39FF14] text-[#050706]" />}
                <span aria-hidden="true">·</span>
                <span>{track.album}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleFavorite(track.id)}
              aria-label={isFavorite ? 'Remove from liked songs' : 'Add to liked songs'}
              className="crystal-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-[#39FF14] text-[#39FF14]' : 'text-[#E8F5E9]'}`} />
            </button>
          </div>

          {/* Wide soundwave visualizer */}
          <div className="flex h-16 items-end gap-1.5" aria-hidden="true">
            {bars.map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-full transition-transform duration-100"
                style={{
                  height: '100%',
                  transform: `scaleY(${v})`,
                  transformOrigin: 'bottom center',
                  background: 'linear-gradient(180deg, #A5FF80 0%, #39FF14 65%, #101B15 100%)',
                  opacity: isPlaying ? 0.9 : 0.35,
                }}
              />
            ))}
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="relative flex h-5 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #4ae3d6, #39FF14)' }}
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
            <div className="font-mono-num flex justify-between text-xs text-[#94A39A]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(effectiveDuration)}</span>
            </div>
          </div>

          {/* Transport + volume */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
                className={`p-2 ${shuffle ? 'text-[#39FF14]' : 'text-[#94A39A] hover:text-[#E8F5E9]'}`}
              >
                <Shuffle className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous track"
                className="p-2 text-[#E8F5E9] hover:scale-105 transition-transform"
              >
                <SkipBack className="h-7 w-7 fill-current" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5E9] text-[#050706] shadow-[0_0_28px_rgba(232,245,233,0.3)] hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause className="h-7 w-7 fill-current" /> : <Play className="h-7 w-7 translate-x-0.5 fill-current" />}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next track"
                className="p-2 text-[#E8F5E9] hover:scale-105 transition-transform"
              >
                <SkipForward className="h-7 w-7 fill-current" />
              </button>
              <button
                type="button"
                onClick={onCycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                className={`p-2 ${repeatMode !== 'off' ? 'text-[#39FF14]' : 'text-[#94A39A] hover:text-[#E8F5E9]'}`}
              >
                {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
              </button>
            </div>

            <div className="crystal-pill flex items-center gap-2.5 rounded-full px-4 py-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="text-[#E8F5E9] hover:text-[#39FF14]"
              >
                {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effVol}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="sonora-range w-24"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom quiet shortcut hint */}
      <p className="relative z-10 text-center text-xs text-[#94A39A]">
        Space to play/pause · Arrow keys to seek · M to mute · Esc to close
      </p>
    </div>
  );
}
