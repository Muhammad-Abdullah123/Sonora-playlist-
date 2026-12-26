import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Heart,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Playlist, SortKey, Track } from '../types/music';
import { formatTime } from '../utils/musicLogic';
import { AlbumArtwork } from './AlbumArtwork';

interface TrackListProps {
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  favorites: string[];
  playlists: Playlist[];
  sortKey: SortKey;
  sortDirection: 'asc' | 'desc';
  emptyMessage?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  removablePlaylistId?: string;
  onSortChange: (key: SortKey) => void;
  onPlayTrack: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onRemoveFromPlaylist?: (playlistId: string, trackId: string) => void;
}

export function TrackList({
  tracks,
  currentTrackId,
  isPlaying,
  favorites,
  playlists,
  sortKey,
  sortDirection,
  emptyMessage = 'No tracks found.',
  emptyActionLabel,
  onEmptyAction,
  removablePlaylistId,
  onSortChange,
  onPlayTrack,
  onToggleFavorite,
  onAddToPlaylist,
  onRemoveFromPlaylist,
}: TrackListProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 inline ml-1 text-[#39FF14]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 inline ml-1 text-[#39FF14]" />
    );
  };

  if (tracks.length === 0) {
    return (
      <div className="crystal-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
        <p className="text-sm text-[#94A39A]">{emptyMessage}</p>
        {emptyActionLabel && onEmptyAction && (
          <button
            type="button"
            onClick={onEmptyAction}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#39FF14] px-5 py-2 text-sm font-semibold text-[#050706] transition-transform hover:scale-105 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="crystal-card overflow-visible rounded-2xl">
      {/* Header row */}
      <div className="grid grid-cols-[36px_1fr_auto] sm:grid-cols-[44px_minmax(0,2fr)_minmax(0,1.2fr)_90px_88px] items-center gap-3 border-b border-[#263A2C] px-4 py-3 text-xs font-medium text-[#94A39A]">
        <span className="text-center">#</span>
        <button
          type="button"
          onClick={() => onSortChange('title')}
          className="text-left hover:text-[#E8F5E9] transition-colors whitespace-nowrap"
        >
          Title {renderSortIcon('title')}
        </button>
        <button
          type="button"
          onClick={() => onSortChange('artist')}
          className="hidden sm:block text-left hover:text-[#E8F5E9] transition-colors whitespace-nowrap"
        >
          Artist & Album {renderSortIcon('artist')}
        </button>
        <button
          type="button"
          onClick={() => onSortChange('duration')}
          className="hidden sm:block text-right hover:text-[#E8F5E9] transition-colors whitespace-nowrap"
        >
          Duration {renderSortIcon('duration')}
        </button>
        <span className="text-right">Actions</span>
      </div>

      {/* Track rows */}
      <ul className="divide-y divide-[#263A2C]/55">
        {tracks.map((track, idx) => {
          const isCurrent = track.id === currentTrackId;
          const isRowPlaying = isCurrent && isPlaying;
          const isFav = favorites.includes(track.id);
          const menuOpen = openMenuId === track.id;

          return (
            <li
              key={track.id}
              className={`group relative grid grid-cols-[36px_1fr_auto] sm:grid-cols-[44px_minmax(0,2fr)_minmax(0,1.2fr)_90px_88px] items-center gap-3 px-4 py-2.5 transition-colors ${
                isCurrent ? 'bg-[#39FF14]/[0.07]' : 'hover:bg-white/[0.04]'
              }`}
            >
              {/* Index / Play button */}
              <button
                type="button"
                onClick={() => onPlayTrack(track)}
                aria-label={isRowPlaying ? `Pause ${track.title}` : `Play ${track.title} by ${track.artist}`}
                className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-mono-num transition-colors hover:bg-[#39FF14]/15 focus-visible:outline-2 focus-visible:outline-[#39FF14]"
              >
                {isRowPlaying ? (
                  <Pause className="h-4 w-4 fill-[#39FF14] text-[#39FF14]" />
                ) : (
                  <>
                    <span className={`group-hover:hidden ${isCurrent ? 'text-[#39FF14] font-semibold' : 'text-[#94A39A]'}`}>
                      {idx + 1}
                    </span>
                    <Play className="hidden h-4 w-4 fill-[#E8F5E9] text-[#E8F5E9] group-hover:block translate-x-[1px]" />
                  </>
                )}
              </button>

              {/* Artwork + title */}
              <button
                type="button"
                onClick={() => onPlayTrack(track)}
                className="flex min-w-0 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#39FF14] rounded-lg"
              >
                <AlbumArtwork artwork={track.artwork} title={track.title} size="xs" />
                <div className="min-w-0">
                  <p className={`truncate text-sm font-medium ${isCurrent ? 'text-[#39FF14]' : 'text-[#E8F5E9]'}`}>
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-[#94A39A] sm:hidden">
                    {track.artist} · {formatTime(track.duration)}
                  </p>
                  <p className="hidden truncate text-xs text-[#94A39A] sm:block">
                    {track.category}{track.isLocal ? ' · Local file' : ''}
                  </p>
                </div>
              </button>

              {/* Artist & album */}
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-sm text-[#E8F5E9]/88">{track.artist}</p>
                <p className="truncate text-xs text-[#94A39A]">{track.album}</p>
              </div>

              {/* Duration */}
              <span className="hidden text-right font-mono-num text-xs text-[#94A39A] sm:block">
                {formatTime(track.duration)}
              </span>

              {/* Actions */}
              <div className="relative flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(track.id)}
                  aria-label={isFav ? `Unlike ${track.title}` : `Like ${track.title}`}
                  aria-pressed={isFav}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-[#39FF14]"
                >
                  <Heart
                    className={`h-4 w-4 transition-colors ${
                      isFav ? 'fill-[#39FF14] text-[#39FF14]' : 'text-[#94A39A] hover:text-[#E8F5E9]'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setOpenMenuId(menuOpen ? null : track.id)}
                  aria-label={`Playlist options for ${track.title}`}
                  aria-expanded={menuOpen}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#94A39A] hover:bg-white/8 hover:text-[#E8F5E9] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-10 z-30 w-52 rounded-2xl border border-[#263A2C] bg-[#0c1410]/96 p-1.5 shadow-2xl backdrop-blur-2xl"
                  >
                    <p className="px-2.5 py-1 text-xs font-medium text-[#94A39A]">Add to playlist</p>
                    <div className="max-h-44 overflow-y-auto">
                      {playlists.map((pl) => {
                        const exists = pl.trackIds.includes(track.id);
                        return (
                          <button
                            key={pl.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onAddToPlaylist(pl.id, track.id);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs text-[#E8F5E9] hover:bg-white/8"
                          >
                            <span className="truncate">{pl.name}</span>
                            {exists && <span className="text-[#39FF14]">Added</span>}
                          </button>
                        );
                      })}
                    </div>
                    {removablePlaylistId && onRemoveFromPlaylist && (
                      <>
                        <div className="my-1 border-t border-[#263A2C]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onRemoveFromPlaylist(removablePlaylistId, track.id);
                            setOpenMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs text-rose-300 hover:bg-rose-500/12"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove from playlist
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
