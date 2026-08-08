import React from 'react';
import { Play, CheckCircle2, Clock, Plus, Edit3, ArrowUp, ArrowDown, StickyNote } from 'lucide-react';
import { LessonSegment } from '../types';
import { CATEGORY_META, formatTime } from '../data/templates';

interface SegmentListProps {
  segments: LessonSegment[];
  currentSegmentIndex: number;
  onSelectSegment: (index: number) => void;
  onOpenEditPlan: () => void;
  onOpenNewSegment: () => void;
  onMoveSegment?: (index: number, direction: 'up' | 'down') => void;
}

export const SegmentList: React.FC<SegmentListProps> = ({
  segments,
  currentSegmentIndex,
  onSelectSegment,
  onOpenEditPlan,
  onOpenNewSegment,
  onMoveSegment,
}) => {
  const totalLessonDuration = segments.reduce((sum, s) => sum + s.durationSeconds, 0);

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm transition-colors">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="font-extrabold text-slate-900 dark:text-white text-lg tracking-tight flex items-center gap-2">
            <span>Lesson Segments Sequence</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {segments.length} Parts
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Total Duration: <strong className="text-slate-700 dark:text-slate-200">{formatTime(totalLessonDuration)}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNewSegment}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 font-bold text-xs hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Segment</span>
          </button>
          <button
            onClick={onOpenEditPlan}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Plan</span>
          </button>
        </div>
      </div>

      {/* Segments Stack */}
      <div className="space-y-2.5">
        {segments.map((seg, idx) => {
          const isActive = idx === currentSegmentIndex;
          const isPassed = idx < currentSegmentIndex;
          const categoryMeta = CATEGORY_META[seg.category] || CATEGORY_META.custom;

          return (
            <div
              key={seg.id || idx}
              onClick={() => onSelectSegment(idx)}
              className={`group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer relative ${
                isActive
                  ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-500 ring-2 ring-indigo-500/30 shadow-md'
                  : isPassed
                  ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800/80 opacity-75 hover:opacity-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Left Info */}
              <div className="flex items-start sm:items-center gap-3">
                {/* Sequence Circle / Status */}
                <div
                  className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isPassed
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isPassed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                      {seg.name}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${categoryMeta.badgeBg} ${categoryMeta.text} ${categoryMeta.border}`}
                    >
                      {categoryMeta.label}
                    </span>
                  </div>

                  {seg.note && seg.note.trim().length > 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 line-clamp-1">
                      <StickyNote className="w-3 h-3 text-amber-500 shrink-0" />
                      <span>{seg.note}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Right Side: Duration & Quick Jump */}
              <div className="flex items-center justify-between sm:justify-end gap-3 mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{formatTime(seg.durationSeconds)}</span>
                </div>

                {onMoveSegment && (
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveSegment(idx, 'up');
                      }}
                      disabled={idx === 0}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveSegment(idx, 'down');
                      }}
                      disabled={idx === segments.length - 1}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSegment(idx);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isActive ? 'Active' : 'Jump To'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
