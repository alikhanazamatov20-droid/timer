import React, { useState } from 'react';
import { Eye, EyeOff, BookOpen, Edit2, Check } from 'lucide-react';

interface TeacherNotesCardProps {
  note?: string;
  segmentName: string;
  onUpdateNote: (note: string) => void;
  isStudentMode: boolean;
  onToggleStudentMode: () => void;
}

export const TeacherNotesCard: React.FC<TeacherNotesCardProps> = ({
  note,
  segmentName,
  onUpdateNote,
  isStudentMode,
  onToggleStudentMode,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftNote, setDraftNote] = useState(note || '');

  const handleSave = () => {
    onUpdateNote(draftNote);
    setIsEditing(false);
  };

  if (isStudentMode) {
    return (
      <div className="w-full bg-slate-100/80 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <EyeOff className="w-4 h-4 text-slate-400" />
          <span>Student Projection View Active (Teacher notes hidden from projector)</span>
        </div>
        <button
          onClick={onToggleStudentMode}
          className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" /> Show Notes
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-amber-50/90 dark:bg-slate-800/80 border border-amber-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-sm transition-all">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Teacher Cues & Instructions ({segmentName})</span>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing ? (
            <button
              onClick={() => {
                setDraftNote(note || '');
                setIsEditing(true);
              }}
              className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" /> Edit Note
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" /> Save
            </button>
          )}

          <button
            onClick={onToggleStudentMode}
            title="Hide notes for student projection screen"
            className="p-1 rounded-md text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isEditing ? (
        <textarea
          value={draftNote}
          onChange={(e) => setDraftNote(e.target.value)}
          placeholder="Add prompt questions, page numbers, or teacher reminders for this segment..."
          className="w-full text-xs sm:text-sm bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-2.5 rounded-xl border border-amber-300 dark:border-slate-600 focus:outline-hidden focus:ring-2 focus:ring-amber-500 min-h-[60px]"
        />
      ) : (
        <p className="text-xs sm:text-sm text-amber-950 dark:text-slate-200 leading-relaxed font-medium">
          {note && note.trim().length > 0 ? (
            note
          ) : (
            <span className="italic text-slate-400 dark:text-slate-500">
              No short note added for this segment. Click 'Edit Note' to add reminders.
            </span>
          )}
        </p>
      )}
    </div>
  );
};
