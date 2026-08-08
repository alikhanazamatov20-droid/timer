import React, { useState } from 'react';
import { X, Plus, Trash2, ArrowUp, ArrowDown, Save, Clock, BookOpen, AlertCircle } from 'lucide-react';
import { LessonPlan, LessonSegment, SegmentCategory } from '../types';
import { CATEGORY_META, formatTime } from '../data/templates';

interface LessonPlanEditorProps {
  plan: LessonPlan;
  isOpen: boolean;
  onClose: () => void;
  onSavePlan: (updatedPlan: LessonPlan) => void;
}

export const LessonPlanEditor: React.FC<LessonPlanEditorProps> = ({
  plan,
  isOpen,
  onClose,
  onSavePlan,
}) => {
  const [title, setTitle] = useState(plan.title);
  const [description, setDescription] = useState(plan.description || '');
  const [subject, setSubject] = useState(plan.subject || '');
  const [gradeLevel, setGradeLevel] = useState(plan.gradeLevel || '');
  const [autoAdvance, setAutoAdvance] = useState(plan.autoAdvance);
  const [segments, setSegments] = useState<LessonSegment[]>(plan.segments);

  if (!isOpen) return null;

  const handleSegmentChange = (index: number, field: keyof LessonSegment, value: unknown) => {
    const updated = [...segments];
    updated[index] = { ...updated[index], [field]: value };
    setSegments(updated);
  };

  const handleDurationMinuteChange = (index: number, minutes: number) => {
    const safeMin = Math.max(0, minutes);
    const currSecs = segments[index].durationSeconds % 60;
    const newTotal = safeMin * 60 + currSecs;
    handleSegmentChange(index, 'durationSeconds', Math.max(10, newTotal));
  };

  const handleDurationSecondChange = (index: number, seconds: number) => {
    const safeSec = Math.max(0, Math.min(59, seconds));
    const currMins = Math.floor(segments[index].durationSeconds / 60);
    const newTotal = currMins * 60 + safeSec;
    handleSegmentChange(index, 'durationSeconds', Math.max(10, newTotal));
  };

  const handleAddSegment = () => {
    const newSeg: LessonSegment = {
      id: `seg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: 'New Activity',
      durationSeconds: 300, // 5 min
      order: segments.length + 1,
      category: 'custom',
      note: '',
    };
    setSegments([...segments, newSeg]);
  };

  const handleDeleteSegment = (index: number) => {
    if (segments.length <= 1) {
      alert('A lesson plan must have at least one segment.');
      return;
    }
    const updated = segments.filter((_, i) => i !== index);
    // Re-index order
    const reindexed = updated.map((seg, i) => ({ ...seg, order: i + 1 }));
    setSegments(reindexed);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === segments.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...segments];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const reindexed = updated.map((seg, i) => ({ ...seg, order: i + 1 }));
    setSegments(reindexed);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a plan title.');
      return;
    }

    const updatedPlan: LessonPlan = {
      ...plan,
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      gradeLevel: gradeLevel.trim(),
      autoAdvance,
      segments: segments.map((s, i) => ({ ...s, order: i + 1 })),
      updatedAt: Date.now(),
    };

    onSavePlan(updatedPlan);
    onClose();
  };

  const totalSeconds = segments.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col my-8 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Edit Lesson Plan Segments</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize segment sequence, durations, categories, and teacher prompts.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Plan Meta Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Lesson Plan Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 50-Min Math Review, Biology Lab"
                className="w-full text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Subject / Topic (Optional)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Science, History, Art"
                className="w-full text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Grade / Class Level
              </label>
              <input
                type="text"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder="e.g. 7th Grade, Period 3"
                className="w-full text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2 flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAdvance}
                  onChange={(e) => setAutoAdvance(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 dark:border-slate-700 focus:ring-indigo-500 cursor-pointer"
                />
                <span>Automatically start next segment when current segment ends</span>
              </label>

              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Total: {formatTime(totalSeconds)}</span>
              </div>
            </div>
          </div>

          {/* Segments Section Header */}
          <div className="flex items-center justify-between pt-2">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
              Segments & Timings ({segments.length})
            </h3>

            <button
              type="button"
              onClick={handleAddSegment}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Segment</span>
            </button>
          </div>

          {/* Segment Items list */}
          <div className="space-y-3">
            {segments.map((seg, idx) => {
              const mins = Math.floor((seg.durationSeconds || 0) / 60);
              const secs = (seg.durationSeconds || 0) % 60;

              return (
                <div
                  key={seg.id || idx}
                  className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    {/* Index & Name */}
                    <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
                      <span className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold text-xs flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <input
                        type="text"
                        required
                        value={seg.name}
                        onChange={(e) => handleSegmentChange(idx, 'name', e.target.value)}
                        placeholder="Segment Name (e.g. Warm-Up)"
                        className="w-full text-sm font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Category Selector */}
                    <select
                      value={seg.category}
                      onChange={(e) =>
                        handleSegmentChange(idx, 'category', e.target.value as SegmentCategory)
                      }
                      className="text-xs font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {Object.entries(CATEGORY_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>

                    {/* Duration Picker (Mins & Secs) */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex items-center gap-1 bg-white dark:bg-slate-900 px-2 py-1 rounded-xl border border-slate-300 dark:border-slate-600">
                        <input
                          type="number"
                          min="0"
                          max="300"
                          value={mins}
                          onChange={(e) => handleDurationMinuteChange(idx, parseInt(e.target.value) || 0)}
                          className="w-12 text-center text-xs font-mono font-bold text-slate-900 dark:text-white bg-transparent focus:outline-hidden"
                        />
                        <span className="text-[11px] font-bold text-slate-400">m</span>
                        <span className="text-slate-300 dark:text-slate-600">:</span>
                        <input
                          type="number"
                          min="0"
                          max="59"
                          value={secs}
                          onChange={(e) => handleDurationSecondChange(idx, parseInt(e.target.value) || 0)}
                          className="w-10 text-center text-xs font-mono font-bold text-slate-900 dark:text-white bg-transparent focus:outline-hidden"
                        />
                        <span className="text-[11px] font-bold text-slate-400">s</span>
                      </div>
                    </div>

                    {/* Reorder / Delete Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20 cursor-pointer"
                        title="Move Segment Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 'down')}
                        disabled={idx === segments.length - 1}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20 cursor-pointer"
                        title="Move Segment Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSegment(idx)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                        title="Delete Segment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Teacher Note / Cue Field */}
                  <div>
                    <input
                      type="text"
                      value={seg.note || ''}
                      onChange={(e) => handleSegmentChange(idx, 'note', e.target.value)}
                      placeholder="Optional short note for teacher (e.g. 'Hand out worksheet B', 'Prompt: Describe gravity')"
                      className="w-full text-xs bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700/70 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </form>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Lesson Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
