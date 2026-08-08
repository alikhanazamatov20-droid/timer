import React from 'react';
import { Play, Pause, Maximize, Minimize, Volume2, Plus, Edit3, Sun, Moon, Layers, Sparkles, Monitor } from 'lucide-react';
import { DisplayTheme, LessonPlan, SoundSettings } from '../types';

interface HeaderProps {
  currentPlan: LessonPlan;
  plans: LessonPlan[];
  onSelectPlan: (planId: string) => void;
  onOpenPlanManager: () => void;
  onOpenEditPlan: () => void;
  onOpenNewPlan: () => void;
  onOpenSoundSettings: () => void;
  displayTheme: DisplayTheme;
  onChangeTheme: (theme: DisplayTheme) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  soundSettings: SoundSettings;
  isRunning: boolean;
  onTogglePlayPause: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPlan,
  plans,
  onSelectPlan,
  onOpenPlanManager,
  onOpenEditPlan,
  onOpenNewPlan,
  onOpenSoundSettings,
  displayTheme,
  onChangeTheme,
  isFullscreen,
  onToggleFullscreen,
  soundSettings,
  isRunning,
  onTogglePlayPause,
}) => {
  return (
    <header className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-6 transition-colors duration-200 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Brand / Title & Plan Quick Switch */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm font-bold text-lg">
              ⏱️
            </div>
            <div>
              <h1 className="font-bold text-slate-900 dark:text-white text-base leading-snug tracking-tight">
                Classroom Timer
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Lesson Segment Manager
              </p>
            </div>
          </div>

          {/* Plan Selector Dropdown */}
          <div className="flex items-center gap-2 ml-2">
            <select
              value={currentPlan.id}
              onChange={(e) => onSelectPlan(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-semibold rounded-lg px-3 py-1.5 border border-slate-300 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 cursor-pointer max-w-[180px] sm:max-w-[240px] truncate"
            >
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.title}
                </option>
              ))}
            </select>

            <button
              onClick={onOpenEditPlan}
              title="Edit Current Lesson Plan"
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-300 dark:border-slate-700"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenPlanManager}
              title="All Lesson Plans Library"
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-300 dark:border-slate-700 flex items-center gap-1 text-xs font-medium px-2"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Plans</span>
            </button>
          </div>
        </div>

        {/* Right: Controls & Presets */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end overflow-x-auto py-0.5">
          {/* Quick New Plan Button */}
          <button
            onClick={onOpenNewPlan}
            className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Plan</span>
          </button>

          {/* Sound Settings Button */}
          <button
            onClick={onOpenSoundSettings}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              soundSettings.enabled
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400'
            }`}
            title="Audio Bell & Chime Settings"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {soundSettings.enabled ? soundSettings.soundType : 'Muted'}
            </span>
          </button>

          {/* Theme Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs">
            <button
              onClick={() => onChangeTheme('light-clean')}
              className={`p-1.5 rounded-md font-medium transition-colors ${
                displayTheme === 'light-clean'
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Light Clean Theme"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onChangeTheme('dark-projection')}
              className={`p-1.5 rounded-md font-medium transition-colors ${
                displayTheme === 'dark-projection'
                  ? 'bg-slate-900 text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Dark Projection Mode (High-contrast for Smartboards)"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onChangeTheme('warm-amber')}
              className={`p-1.5 rounded-md font-medium transition-colors ${
                displayTheme === 'warm-amber'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Warm Amber Soft Theme"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={onToggleFullscreen}
            className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Classroom Projector Fullscreen'}
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
