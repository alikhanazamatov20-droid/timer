import React from 'react';
import { X, Volume2, VolumeX, Play, BellRing, Check } from 'lucide-react';
import { SoundSettings, SoundType } from '../types';
import { soundSynth } from '../utils/audio';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundSettings: SoundSettings;
  onUpdateSoundSettings: (settings: SoundSettings) => void;
}

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  isOpen,
  onClose,
  soundSettings,
  onUpdateSoundSettings,
}) => {
  if (!isOpen) return null;

  const handleSoundTypeChange = (type: SoundType) => {
    onUpdateSoundSettings({ ...soundSettings, soundType: type });
    if (type !== 'none') {
      soundSynth.playSound(type, soundSettings.volume);
    }
  };

  const handleTestSound = () => {
    soundSynth.playSound(soundSettings.soundType, soundSettings.volume);
  };

  const soundOptions: { type: SoundType; name: string; desc: string }[] = [
    { type: 'chime', name: 'Gentle Bell Chime', desc: 'Pleasant 4-note ascending bell chime' },
    { type: 'gong', name: 'Deep Classroom Gong', desc: 'Resonant low-tone gong for quiet transitions' },
    { type: 'marimba', name: 'Warm Marimba', desc: 'Soft acoustic wooden strike notes' },
    { type: 'digital', name: 'Digital Timer Beep', desc: 'Classic digital timer triple alert' },
    { type: 'none', name: 'Silent / Muted', desc: 'No sound alerts on segment completion' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Classroom Alert Audio Settings</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose chime tones and volume for segment end signals.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5">
          {/* Enable Sound Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              {soundSettings.enabled ? (
                <Volume2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-rose-500" />
              )}
              <div>
                <span className="font-bold text-slate-900 dark:text-white text-sm block">
                  Enable Audio Alerts
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Play sound when segment ends
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={soundSettings.enabled}
              onChange={(e) =>
                onUpdateSoundSettings({ ...soundSettings, enabled: e.target.checked })
              }
              className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
            />
          </div>

          {/* Sound Types */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
              Select Chime Tone
            </label>
            <div className="space-y-2">
              {soundOptions.map((opt) => {
                const isSelected = soundSettings.soundType === opt.type;

                return (
                  <div
                    key={opt.type}
                    onClick={() => handleSoundTypeChange(opt.type)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                        {opt.name}
                        {isSelected && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                        {opt.desc}
                      </span>
                    </div>

                    {opt.type !== 'none' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundSynth.playSound(opt.type, soundSettings.volume);
                        }}
                        className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-slate-700 dark:text-slate-300 hover:text-indigo-600 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Test</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Volume Slider */}
          {soundSettings.soundType !== 'none' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Volume Level</span>
                <span>{Math.round(soundSettings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={soundSettings.volume}
                onChange={(e) =>
                  onUpdateSoundSettings({ ...soundSettings, volume: parseFloat(e.target.value) })
                }
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          )}

          {/* Warning Chime Option */}
          <div className="flex items-center justify-between p-3.5 bg-amber-50/80 dark:bg-slate-800/80 rounded-2xl border border-amber-200 dark:border-slate-700">
            <div className="flex items-center gap-2.5">
              <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Play subtle warning beep at 60s remaining
              </span>
            </div>
            <input
              type="checkbox"
              checked={soundSettings.playWarningChime}
              onChange={(e) =>
                onUpdateSoundSettings({ ...soundSettings, playWarningChime: e.target.checked })
              }
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
