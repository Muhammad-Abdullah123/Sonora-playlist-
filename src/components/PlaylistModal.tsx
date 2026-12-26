import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { validatePlaylistName } from '../utils/musicLogic';

interface PlaylistModalProps {
  open: boolean;
  existingNames: string[];
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
}

export function PlaylistModal({ open, existingNames, onClose, onCreate }: PlaylistModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setDescription('');
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePlaylistName(name, existingNames);
    if (validationError) {
      setError(validationError);
      return;
    }
    onCreate(
      name.trim(),
      description.trim() || 'A custom collection curated in SONORA.'
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="playlist-modal-title"
        className="crystal-panel w-full max-w-md rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h3 id="playlist-modal-title" className="font-display text-xl font-bold text-[#E8F5E9]">
            Create New Playlist
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create playlist dialog"
            className="crystal-btn flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="playlist-name-input" className="block text-xs font-medium text-[#E8F5E9]">
              Playlist name
            </label>
            <input
              id="playlist-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Late Night Coding"
              autoFocus
              className="w-full rounded-xl border border-[#263A2C] bg-[#0c1410]/80 px-4 py-2.5 text-sm text-[#E8F5E9] placeholder-[#94A39A]/60 focus:border-[#39FF14] focus:outline-none"
            />
            {error && (
              <p role="alert" className="text-xs text-rose-300">
                {error}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="playlist-desc-input" className="block text-xs font-medium text-[#E8F5E9]">
              Description <span className="text-[#94A39A]">(optional)</span>
            </label>
            <textarea
              id="playlist-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Set the mood for this playlist..."
              className="w-full resize-none rounded-xl border border-[#263A2C] bg-[#0c1410]/80 px-4 py-2.5 text-sm text-[#E8F5E9] placeholder-[#94A39A]/60 focus:border-[#39FF14] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#94A39A] hover:text-[#E8F5E9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#39FF14] px-5 py-2 text-sm font-semibold text-[#050706] transition-transform hover:scale-105 active:scale-95"
            >
              Create Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
