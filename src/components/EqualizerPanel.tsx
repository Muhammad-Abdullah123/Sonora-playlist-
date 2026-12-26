import { RotateCcw, X } from 'lucide-react';
import type { EqPresetId, EqSettings } from '../types/music';
import { EQ_PRESETS, getDefaultEq } from '../utils/musicLogic';

interface EqualizerPanelProps {
  open: boolean;
  eq: EqSettings;
  onClose: () => void;
  onChangeEq: (next: EqSettings) => void;
}

const BANDS: Array<{ key: 'bass' | 'mid' | 'treble'; label: string; freq: string }> = [
  { key: 'bass', label: 'Bass', freq: '180 Hz' },
  { key: 'mid', label: 'Midrange', freq: '1 kHz' },
  { key: 'treble', label: 'Treble', freq: '4.2 kHz' },
];

export function EqualizerPanel({ open, eq, onClose, onChangeEq }: EqualizerPanelProps) {
  if (!open) return null;

  const applyPreset = (presetId: EqPresetId) => {
    const p = EQ_PRESETS[presetId];
    onChangeEq({ preset: presetId, bass: p.bass, mid: p.mid, treble: p.treble });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="eq-dialog-title"
        className="crystal-panel w-full max-w-md rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 id="eq-dialog-title" className="font-display text-lg font-bold text-[#E8F5E9]">
              Audio Equalizer
            </h3>
            <p className="text-xs text-[#94A39A]">Live 3-band Web Audio frequency shaping</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeEq(getDefaultEq())}
              aria-label="Reset equalizer to flat"
              className="crystal-btn flex h-9 w-9 items-center justify-center rounded-full text-[#94A39A] hover:text-[#E8F5E9]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close equalizer"
              className="crystal-btn flex h-9 w-9 items-center justify-center rounded-full text-[#E8F5E9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(Object.keys(EQ_PRESETS) as EqPresetId[]).map((presetId) => {
            const active = eq.preset === presetId;
            return (
              <button
                key={presetId}
                type="button"
                onClick={() => applyPreset(presetId)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#39FF14] text-[#050706]'
                    : 'border border-[#263A2C] bg-[#17251C]/70 text-[#94A39A] hover:text-[#E8F5E9]'
                }`}
              >
                {EQ_PRESETS[presetId].label}
              </button>
            );
          })}
        </div>

        {/* Sliders */}
        <div className="mt-6 space-y-5">
          {BANDS.map(({ key, label, freq }) => {
            const val = eq[key];
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#E8F5E9]">
                    {label} <span className="text-[#94A39A]">· {freq}</span>
                  </span>
                  <span className="font-mono-num text-[#39FF14]">
                    {val > 0 ? `+${val}` : val} dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={val}
                  aria-label={`${label} gain`}
                  onChange={(e) =>
                    onChangeEq({
                      ...eq,
                      preset: 'flat',
                      [key]: Number(e.target.value),
                    })
                  }
                  className="sonora-range h-2 w-full rounded-full bg-white/15 accent-[#39FF14]"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
