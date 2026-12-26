import {
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Track } from '../types/music';
import { formatTime } from '../utils/musicLogic';
import { AlbumArtwork } from './AlbumArtwork';

interface BottomMiniBarProps {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  isFavorite: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleFavorite: (trackId: string) => void;
  onOpenQueue: () => void;
  onExpand: () => void;
}

export function BottomMiniBar({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  muted,
  isFavorite,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleFavorite,
  onOpenQueue,
  onExpand,
}: BottomMiniBarProps) {
  const effectiveDuration = duration > 0 ? duration : track.duration;
  const pct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const effVol = muted ? 0 : volume;

  return (
    <div
      role="region"
      aria-label="Persistent playback bar"
      className="fixed bottom-16 md:bottom-4 left-2 right-2 md:left-[116px] md:right-6 z-30"
    >
      <div className="crystal-panel mx-auto flex max-w-[1280px] flex-col rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5">
        {/* Top ultra-slim progress bar */}
        <div className="relative -mt-2 mb-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #4ae3d6, #39FF14)',
            }}
          />
          <input
            type="range"
            min={0}
            max={effectiveDuration}
            step={0.1}
            value={Math.min(currentTime, effectiveDuration)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Seek track"
            className="sonora-range absolute inset-0 h-full w-full opacity-0"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          {/* Left: mini art & info */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={onExpand}
              className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              aria-label={`Expand ${track.title}`}
            >
              <AlbumArtwork artwork={track.artwork} title={track.title} size="xs" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#E8F5E9]">{track.title}</p>
              <p className="truncate text-xs text-[#94A39A]">{track.artist}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleFavorite(track.id)}
              aria-label={isFavorite ? `Unlike ${track.title}` : `Like ${track.title}`}
              className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#39FF14] text-[#39FF14]' : 'text-[#94A39A]'}`} />
            </button>
          </div>

          {/* Center: transport */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9] hover:bg-white/10"
            >
              <SkipBack className="h-4 w-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F5E9] text-[#050706] transition-transform hover:scale-105 active:scale-95"
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-[1px] fill-current" />}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next track"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9] hover:bg-white/10"
            >
              <SkipForward className="h-4 w-4 fill-current" />
            </button>
            <span className="hidden lg:inline ml-2 font-mono-num text-xs text-[#94A39A]">
              {formatTime(currentTime)} / {formatTime(effectiveDuration)}
            </span>
          </div>

          {/* Right: volume + queue + expand */}
          <div className="hidden md:flex flex-1 items-center justify-end gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#E8F5E9]/85 hover:text-[#39FF14]"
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
              className="sonora-range w-24 accent-[#39FF14]"
            />
            <button
              type="button"
              onClick={onOpenQueue}
              aria-label="Open queue"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#E8F5E9]/85 hover:text-[#39FF14]"
            >
              <ListMusic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onExpand}
              aria-label="Expand player"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#E8F5E9]/85 hover:text-[#39FF14]"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
