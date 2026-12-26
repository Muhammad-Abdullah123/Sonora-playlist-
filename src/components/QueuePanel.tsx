import { Pause, Play, X } from 'lucide-react';
import type { Track } from '../types/music';
import { formatTime } from '../utils/musicLogic';
import { AlbumArtwork } from './AlbumArtwork';

interface QueuePanelProps {
  open: boolean;
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  queueLabel: string;
  onClose: () => void;
  onPlayTrack: (track: Track) => void;
}

export function QueuePanel({
  open,
  tracks,
  currentTrackId,
  isPlaying,
  queueLabel,
  onClose,
  onPlayTrack,
}: QueuePanelProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="queue-title"
        className="crystal-panel flex h-full w-full max-w-sm flex-col border-l border-[#263A2C] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#263A2C] pb-4">
          <div className="min-w-0">
            <h3 id="queue-title" className="font-display text-lg font-bold text-[#E8F5E9]">
              Play Queue
            </h3>
            <p className="truncate text-xs text-[#94A39A]">{queueLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close play queue"
            className="crystal-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#E8F5E9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-4 flex-1 space-y-1.5 overflow-y-auto pr-1">
          {tracks.map((track) => {
            const isCurrent = track.id === currentTrackId;
            return (
              <li key={track.id}>
                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${
                    isCurrent ? 'bg-[#39FF14]/12 border border-[#39FF14]/25' : 'hover:bg-white/6 border border-transparent'
                  }`}
                >
                  <AlbumArtwork artwork={track.artwork} title={track.title} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-medium ${isCurrent ? 'text-[#39FF14]' : 'text-[#E8F5E9]'}`}>
                      {track.title}
                    </p>
                    <p className="truncate text-xs text-[#94A39A]">{track.artist}</p>
                  </div>
                  <span className="font-mono-num text-xs text-[#94A39A]">
                    {isCurrent && isPlaying ? (
                      <Pause className="h-4 w-4 fill-[#39FF14] text-[#39FF14]" />
                    ) : isCurrent ? (
                      <Play className="h-4 w-4 fill-[#39FF14] text-[#39FF14]" />
                    ) : (
                      formatTime(track.duration)
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
