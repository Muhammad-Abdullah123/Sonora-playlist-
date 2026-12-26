import { Pause, Play } from 'lucide-react';
import type { Playlist } from '../types/music';
import { AlbumArtwork } from './AlbumArtwork';

interface PlaylistGridProps {
  playlists: Playlist[];
  activePlaylistId: string | null;
  currentTrackPlaylistId: string | null;
  isPlaying: boolean;
  categories: readonly string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onOpenPlaylist: (playlistId: string) => void;
  onPlayPlaylist: (playlistId: string) => void;
}

export function PlaylistGrid({
  playlists,
  activePlaylistId,
  currentTrackPlaylistId,
  isPlaying,
  categories,
  selectedCategory,
  onSelectCategory,
  onOpenPlaylist,
  onPlayPlaylist,
}: PlaylistGridProps) {
  const filtered =
    selectedCategory === 'All'
      ? playlists
      : playlists.filter((p) => p.category === selectedCategory);

  return (
    <section aria-labelledby="playlists-heading" className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 id="playlists-heading" className="font-display text-2xl font-bold tracking-tight text-[#E8F5E9]">
            Curated Playlists
          </h3>
          <p className="mt-1 text-sm text-[#94A39A]">
            Atmospheric collections crafted for every mood and session.
          </p>
        </div>

        {/* Interactive filter bar (functional segmented tabs) */}
        <div
          role="tablist"
          aria-label="Filter playlists by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                  active
                    ? 'bg-[#39FF14] text-[#050706]'
                    : 'bg-[#17251C]/70 text-[#94A39A] border border-[#263A2C] hover:border-[#A5FF80]/40 hover:text-[#E8F5E9]'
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

      {filtered.length === 0 ? (
        <div className="crystal-card rounded-2xl p-8 text-center">
          <p className="text-sm text-[#94A39A]">No playlists match this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {filtered.map((pl) => {
            const isThisPlaying = isPlaying && currentTrackPlaylistId === pl.id;
            const isSelected = activePlaylistId === pl.id;
            return (
              <div
                key={pl.id}
                className={`crystal-card group flex flex-col rounded-2xl p-3.5 ${
                  isSelected ? 'border-[#39FF14]/55' : ''
                }`}
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onOpenPlaylist(pl.id)}
                    className="block w-full rounded-xl focus-visible:outline-2 focus-visible:outline-[#39FF14]"
                    aria-label={`Open ${pl.name} playlist`}
                  >
                    <AlbumArtwork
                      artwork={pl.artwork}
                      title={pl.name}
                      size="lg"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onPlayPlaylist(pl.id)}
                    aria-label={isThisPlaying ? `Pause ${pl.name}` : `Play ${pl.name}`}
                    className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#39FF14] text-[#050706] ring-2 ring-[#050706]/45 shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-all duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#E8F5E9]"
                  >
                    {isThisPlaying ? (
                      <Pause className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPlaylist(pl.id)}
                  className="mt-3.5 text-left focus-visible:outline-2 focus-visible:outline-[#39FF14] rounded-md"
                >
                  <h4 className="font-display text-base font-semibold text-[#E8F5E9] truncate group-hover:text-[#A5FF80] transition-colors">
                    {pl.name}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#94A39A]">
                    {pl.description}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[#94A39A] font-mono-num">
                    <span>{pl.trackIds.length} {pl.trackIds.length === 1 ? 'track' : 'tracks'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{pl.isCustom ? 'Custom' : pl.category}</span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
