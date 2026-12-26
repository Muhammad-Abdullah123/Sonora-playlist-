import { Clock, Heart, Home, Library, Plus, Search } from 'lucide-react';
import type { NavView, Playlist } from '../types/music';

interface SidebarProps {
  activeView: NavView;
  activePlaylistId: string | null;
  playlists: Playlist[];
  likedCount: number;
  onNavigate: (view: NavView, playlistId?: string) => void;
  onCreatePlaylist: () => void;
}

export function SonoraLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id="sonora-gem-bg" x1="6" y1="4" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A5FF80" />
          <stop offset="48%" stopColor="#39FF14" />
          <stop offset="100%" stopColor="#0f8f41" />
        </linearGradient>
        <linearGradient id="sonora-gem-shine" x1="22" y1="3" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Faceted crystal squircle/hexagon frame */}
      <path
        d="M22 2.5L38 11.75V32.25L22 41.5L6 32.25V11.75L22 2.5Z"
        fill="url(#sonora-gem-bg)"
      />
      {/* Top crystal specular facet */}
      <path
        d="M22 2.5L38 11.75L22 21L6 11.75L22 2.5Z"
        fill="url(#sonora-gem-shine)"
      />
      {/* Inner obsidian acoustic chamber */}
      <path
        d="M22 7.5L33.5 14.15V29.85L22 36.5L10.5 29.85V14.15L22 7.5Z"
        fill="#050706"
        fillOpacity="0.92"
      />
      {/* Precision vertical sound-wave bars forming a rhythmic pulse */}
      <rect x="14.5" y="19.5" width="2.4" height="5" rx="1.2" fill="#A5FF80" />
      <rect x="18.6" y="15" width="2.4" height="14" rx="1.2" fill="#39FF14" />
      <rect x="22.7" y="12.5" width="2.4" height="19" rx="1.2" fill="#E8F5E9" />
      <rect x="26.8" y="17" width="2.4" height="10" rx="1.2" fill="#39FF14" />
    </svg>
  );
}

const NAV_ITEMS: Array<{ id: NavView; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'liked', label: 'Liked', icon: Heart },
  { id: 'recent', label: 'Recent', icon: Clock },
];

export function Sidebar({
  activeView,
  activePlaylistId,
  playlists,
  likedCount,
  onNavigate,
  onCreatePlaylist,
}: SidebarProps) {
  return (
    <>
      {/* Desktop slim crystal navigation rail matching attached reference */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex fixed left-0 top-0 bottom-0 z-30 w-[96px] flex-col items-center justify-between border-r border-[#263A2C]/65 bg-[#0a120e]/72 py-6 backdrop-blur-2xl"
      >
        {/* Top brand mark */}
        <div className="flex flex-col items-center gap-6 w-full px-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group flex flex-col items-center gap-1.5 rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-[#39FF14]"
            aria-label="SONORA Home"
          >
            <SonoraLogo className="w-10 h-10 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-display text-[10px] font-bold tracking-[0.22em] text-[#E8F5E9]">
              SONORA
            </span>
          </button>

          {/* Stacked rail navigation items */}
          <nav className="flex w-full flex-col items-center gap-2">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeView === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={id === 'liked' ? `Liked Songs (${likedCount})` : label}
                  className={`relative flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-2.5 text-[11px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                    isActive
                      ? 'crystal-nav-active text-[#39FF14]'
                      : 'text-[#94A39A] hover:bg-white/5 hover:text-[#E8F5E9]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Divider + New Playlist */}
          <div className="w-10 border-t border-[#263A2C]" aria-hidden="true" />

          <button
            type="button"
            onClick={onCreatePlaylist}
            aria-label="Create new playlist"
            title="New Playlist"
            className="crystal-btn flex h-10 w-10 items-center justify-center rounded-full text-[#A5FF80] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
          >
            <Plus className="h-5 w-5" />
          </button>

          {/* Compact playlist quick-buttons */}
          <div className="flex max-h-[260px] w-full flex-col items-center gap-1.5 overflow-y-auto px-2 pb-1">
            {playlists.slice(0, 6).map((pl) => {
              const isActive = activeView === 'playlist' && activePlaylistId === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onNavigate('playlist', pl.id)}
                  aria-label={`Open playlist ${pl.name}`}
                  title={pl.name}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-display font-bold transition-all focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                    isActive
                      ? 'ring-2 ring-[#39FF14] scale-105 text-[#050706]'
                      : 'border border-white/15 text-[#E8F5E9] hover:border-[#A5FF80]/50'
                  }`}
                  style={{
                    background: isActive
                      ? '#39FF14'
                      : `linear-gradient(135deg, ${pl.artwork.secondary}, ${pl.artwork.base})`,
                  }}
                >
                  {pl.name.slice(0, 2).toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom profile avatar */}
        <button
          type="button"
          onClick={() => onNavigate('library')}
          aria-label="Your profile and library"
          className="flex flex-col items-center gap-1 rounded-2xl p-1 text-[11px] text-[#94A39A] hover:text-[#E8F5E9] focus-visible:outline-2 focus-visible:outline-[#39FF14]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A5FF80]/30 bg-gradient-to-br from-[#17251C] to-[#0a120e] font-display text-sm font-bold text-[#A5FF80]">
            A
          </div>
          <span>Alex</span>
        </button>
      </aside>

      {/* Mobile compact bottom navigation bar (<= 64px height to respect sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 flex h-16 items-center justify-around border-t border-[#263A2C]/90 bg-[#0a120e]/92 px-2 backdrop-blur-2xl"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-[52px] flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                isActive ? 'text-[#39FF14]' : 'text-[#94A39A]'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
