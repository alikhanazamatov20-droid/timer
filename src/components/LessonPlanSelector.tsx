import React, { useState } from 'react';
import { X, Copy, Trash2, Plus, Download, Upload, Clock, Layers, Check, Sparkles } from 'lucide-react';
import { LessonPlan } from '../types';
import { formatTime } from '../data/templates';

interface LessonPlanSelectorProps {
  plans: LessonPlan[];
  activePlanId: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectPlan: (planId: string) => void;
  onDuplicatePlan: (plan: LessonPlan) => void;
  onDeletePlan: (planId: string) => void;
  onNewPlan: () => void;
  onImportPlan: (plan: LessonPlan) => void;
}

export const LessonPlanSelector: React.FC<LessonPlanSelectorProps> = ({
  plans,
  activePlanId,
  isOpen,
  onClose,
  onSelectPlan,
  onDuplicatePlan,
  onDeletePlan,
  onNewPlan,
  onImportPlan,
}) => {
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);

  if (!isOpen) return null;

  const handleExportJSON = (plan: LessonPlan) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(plan, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${plan.title.replace(/\s+/g, '_')}_lesson_plan.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportSubmit = () => {
    try {
      const parsed = JSON.parse(importText);
      if (!parsed.title || !Array.isArray(parsed.segments)) {
        throw new Error('Invalid lesson plan JSON structure.');
      }
      const newPlan: LessonPlan = {
        ...parsed,
        id: `plan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: `${parsed.title} (Imported)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      onImportPlan(newPlan);
      setImportText('');
      setShowImport(false);
    } catch (e) {
      alert('Failed to parse JSON. Please check the text format.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-3xl max-h-[85vh] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Lesson Plans Library</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select, duplicate, or import timed lesson structures for class.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <button
              onClick={onNewPlan}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Blank Lesson Plan</span>
            </button>

            <button
              onClick={() => setShowImport(!showImport)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Import Plan JSON</span>
            </button>
          </div>

          {/* Import JSON Textarea Drawer */}
          {showImport && (
            <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Paste Lesson Plan JSON Data:
              </label>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='{"title": "My Plan", "segments": [...]}'
                className="w-full text-xs font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-3 rounded-xl border border-slate-300 dark:border-slate-700 min-h-[90px]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImport(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl"
                >
                  Load Plan
                </button>
              </div>
            </div>
          )}

          {/* Plans Grid */}
          <div className="space-y-3">
            {plans.map((plan) => {
              const isActive = plan.id === activePlanId;
              const totalSecs = plan.segments.reduce((acc, s) => acc + s.durationSeconds, 0);

              return (
                <div
                  key={plan.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isActive
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/30'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                        {plan.title}
                      </h3>
                      {isActive && (
                        <span className="bg-indigo-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>

                    {plan.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                        {plan.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {formatTime(totalSecs)}
                      </span>
                      <span>•</span>
                      <span>{plan.segments.length} Segments</span>
                      {plan.subject && (
                        <>
                          <span>•</span>
                          <span className="text-slate-700 dark:text-slate-300 font-semibold">{plan.subject}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!isActive && (
                      <button
                        onClick={() => {
                          onSelectPlan(plan.id);
                          onClose();
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Select Plan
                      </button>
                    )}

                    <button
                      onClick={() => onDuplicatePlan(plan)}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      title="Duplicate Lesson Plan"
                    >
                      <Copy className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleExportJSON(plan)}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      title="Export Plan as JSON file"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    {plans.length > 1 && (
                      <button
                        onClick={() => onDeletePlan(plan.id)}
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors cursor-pointer"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
