import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack, Plus, Minus, Bell, BellOff, ArrowRight } from 'lucide-react';
import { LessonSegment } from '../types';
import { CATEGORY_META, formatTime } from '../data/templates';

interface LargeTimerDisplayProps {
  currentSegment: LessonSegment | null;
  nextSegment: LessonSegment | null;
  currentSegmentIndex: number;
  totalSegments: number;
  timeRemaining: number; // in seconds
  totalSegmentTime: number; // in seconds
  isRunning: boolean;
  onTogglePlayPause: () => void;
  onResetSegment: () => void;
  onNextSegment: () => void;
  onPrevSegment: () => void;
  onAdjustTime: (deltaSeconds: number) => void;
  autoAdvance: boolean;
  onToggleAutoAdvance: () => void;
  warningTimeSeconds: number;
  overallProgressPercent: number;
  isCompleted: boolean;
  onRestartLesson: () => void;
}

export const LargeTimerDisplay: React.FC<LargeTimerDisplayProps> = ({
  currentSegment,
  nextSegment,
  currentSegmentIndex,
  totalSegments,
  timeRemaining,
  totalSegmentTime,
  isRunning,
  onTogglePlayPause,
  onResetSegment,
  onNextSegment,
  onPrevSegment,
  onAdjustTime,
  autoAdvance,
  onToggleAutoAdvance,
  warningTimeSeconds,
  overallProgressPercent,
  isCompleted,
  onRestartLesson,
}) => {
  if (isCompleted || !currentSegment) {
    return (
      <div className="w-full bg-linear-to-b from-indigo-900 via-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 text-center shadow-2xl border border-indigo-800 flex flex-col items-center justify-center my-4 min-h-[360px]">
        <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-4xl mb-4 animate-bounce">
          🎉
        </div>
        <h2 className="text-3xl sm:text-5xl font-black mb-2 tracking-tight">Lesson Complete!</h2>
        <p className="text-slate-300 max-w-md text-base sm:text-lg mb-8">
          All {totalSegments} lesson segments have finished successfully. Great job managing class time!
        </p>
        <button
          onClick={onRestartLesson}
          className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl shadow-lg transition-all hover:scale-105 flex items-center gap-2 text-lg cursor-pointer"
        >
          <RotateCcw className="w-6 h-6" /> Restart Lesson Timer
        </button>
      </div>
    );
  }

  const isWarning = timeRemaining <= warningTimeSeconds && timeRemaining > 0;
  const isOvertime = timeRemaining <= 0;
  const percentRemaining = Math.max(0, Math.min(100, (timeRemaining / (totalSegmentTime || 1)) * 100));
  const categoryMeta = CATEGORY_META[currentSegment.category] || CATEGORY_META.custom;

  return (
    <div
      className={`w-full rounded-3xl p-6 sm:p-10 transition-all duration-300 shadow-xl border relative overflow-hidden ${
        isOvertime
          ? 'bg-rose-950 text-white border-rose-600 ring-4 ring-rose-500/50'
          : isWarning
          ? 'bg-amber-950 text-amber-50 border-amber-600 ring-2 ring-amber-500/40'
          : 'bg-slate-900 text-white border-slate-800'
      }`}
    >
      {/* Background ambient segment color glow */}
      <div
        className="absolute -right-20 -top-20 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ backgroundColor: categoryMeta.accent }}
      />

      {/* Top Header Row inside Timer: Sequence Badge & Next Segment Preview */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 z-10 relative">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800/90 text-slate-200 border border-slate-700 uppercase tracking-wider">
            Segment {currentSegmentIndex + 1} of {totalSegments}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${categoryMeta.badgeBg} ${categoryMeta.text} ${categoryMeta.border}`}
          >
            {categoryMeta.label}
          </span>
        </div>

        {/* Auto Advance Toggle */}
        <button
          onClick={onToggleAutoAdvance}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
            autoAdvance
              ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300 hover:bg-emerald-900/80'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="Auto-start next segment when current timer reaches zero"
        >
          {autoAdvance ? <Bell className="w-3.5 h-3.5 text-emerald-400" /> : <BellOff className="w-3.5 h-3.5" />}
          <span>Auto-Advance: {autoAdvance ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Segment Name (Massive & High Contrast for Classroom Board) */}
      <div className="mb-2 z-10 relative">
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white drop-shadow-xs">
          {currentSegment.order}. {currentSegment.name}
        </h2>
      </div>

      {/* GIANT COUNTDOWN DISPLAY */}
      <div className="my-2 sm:my-4 text-center z-10 relative select-none">
        <div
          className={`font-mono font-black tracking-tighter leading-none text-6xl sm:text-8xl md:text-[9rem] lg:text-[11rem] transition-colors ${
            isOvertime
              ? 'text-rose-400 animate-pulse'
              : isWarning
              ? 'text-amber-300'
              : 'text-white'
          }`}
        >
          {formatTime(timeRemaining)}
        </div>

        {/* Progress Bar for Current Segment */}
        <div className="w-full h-3.5 bg-slate-800/90 rounded-full overflow-hidden my-4 border border-slate-700/60 p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isOvertime
                ? 'bg-rose-500'
                : isWarning
                ? 'bg-amber-400'
                : 'bg-indigo-500'
            }`}
            style={{ width: `${percentRemaining}%` }}
          />
        </div>
      </div>

      {/* Main Interactive Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 z-10 relative">
        {/* Quick Time Adjusters */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-center">
          <button
            onClick={() => onAdjustTime(-60)}
            className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs sm:text-sm border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
            title="Subtract 1 minute"
          >
            <Minus className="w-3.5 h-3.5" /> 1m
          </button>
          <button
            onClick={() => onAdjustTime(60)}
            className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs sm:text-sm border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
            title="Add 1 minute"
          >
            <Plus className="w-3.5 h-3.5" /> 1m
          </button>
          <button
            onClick={() => onAdjustTime(300)}
            className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs sm:text-sm border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
            title="Add 5 minutes"
          >
            <Plus className="w-3.5 h-3.5" /> 5m
          </button>
        </div>

        {/* Primary Play/Pause/Skip Center Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={onPrevSegment}
            disabled={currentSegmentIndex === 0}
            className="p-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl border border-slate-700 transition-colors cursor-pointer"
            title="Previous Segment"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            onClick={onTogglePlayPause}
            className={`px-8 py-4 rounded-2xl font-black text-xl shadow-lg transition-all transform active:scale-95 flex items-center gap-3 cursor-pointer ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-7 h-7 fill-current" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-7 h-7 fill-current ml-1" />
                <span>START</span>
              </>
            )}
          </button>

          <button
            onClick={onResetSegment}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl border border-slate-700 transition-colors cursor-pointer"
            title="Reset Current Segment Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={onNextSegment}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Skip to Next Segment"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Next Segment Quick Preview */}
        <div className="text-right w-full sm:w-auto text-xs text-slate-400 font-medium hidden lg:block">
          {nextSegment ? (
            <div className="flex items-center justify-end gap-1.5 text-slate-300">
              <span className="text-slate-500">Up Next:</span>
              <span className="font-bold text-white max-w-[160px] truncate">{nextSegment.name}</span>
              <span className="bg-slate-800 px-2 py-0.5 rounded-md text-[11px] font-mono">
                {formatTime(nextSegment.durationSeconds)}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
            </div>
          ) : (
            <span className="text-slate-500">Final Lesson Segment</span>
          )}
        </div>
      </div>

      {/* Bottom Overall Lesson Progress Bar */}
      <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-medium">
        <span>Overall Lesson Progress</span>
        <div className="flex-1 mx-4 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${overallProgressPercent}%` }}
          />
        </div>
        <span className="font-bold text-slate-200">{Math.round(overallProgressPercent)}%</span>
      </div>
    </div>
  );
};
