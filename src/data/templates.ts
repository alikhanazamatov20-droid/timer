import { LessonPlan } from '../types';

export const DEFAULT_LESSON_PLANS: LessonPlan[] = [
  {
    id: 'standard-50min',
    title: 'Standard 50-Minute Lesson',
    description: 'Classic high school or middle school 50-minute structure with warm-up, lecture, group task, and exit ticket.',
    subject: 'General Education',
    gradeLevel: '6-12',
    autoAdvance: false,
    warningTimeSeconds: 60,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    segments: [
      {
        id: 's50-1',
        order: 1,
        name: 'Warm-Up / Bell Ringer',
        durationSeconds: 300, // 5 min
        category: 'warmup',
        note: 'Project opening prompt on board. Check attendance and homework submission.',
      },
      {
        id: 's50-2',
        order: 2,
        name: 'Direct Instruction / Lecture',
        durationSeconds: 900, // 15 min
        category: 'instruction',
        note: 'Introduce new concept. Demonstrate sample problem on the whiteboard.',
      },
      {
        id: 's50-3',
        order: 3,
        name: 'Guided Group Activity',
        durationSeconds: 1200, // 20 min
        category: 'groupwork',
        note: 'Students work in pairs on activity sheet. Circulate room to assist struggling tables.',
      },
      {
        id: 's50-4',
        order: 4,
        name: 'Class Sharing & Discussion',
        durationSeconds: 300, // 5 min
        category: 'review',
        note: 'Select 2 student pairs to present their solution strategy to the class.',
      },
      {
        id: 's50-5',
        order: 5,
        name: 'Exit Ticket & Wrap-Up',
        durationSeconds: 300, // 5 min
        category: 'independent',
        note: 'Collect exit slips before dismissal. Assign page 104 (#1-5) for home practice.',
      },
    ],
  },
  {
    id: 'block-90min',
    title: '90-Minute Block Period',
    description: 'Extended block schedule with multi-stage lab work, brain break, and peer critique.',
    subject: 'STEM / Science / Humanities',
    gradeLevel: '9-12',
    autoAdvance: false,
    warningTimeSeconds: 60,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    segments: [
      {
        id: 'b90-1',
        order: 1,
        name: 'Do-Now Quickwrite',
        durationSeconds: 420, // 7 min
        category: 'warmup',
        note: 'Quiet writing prompt: How does temperature affect chemical reaction rate?',
      },
      {
        id: 'b90-2',
        order: 2,
        name: 'Lab Safety Brief & Mini-Lesson',
        durationSeconds: 780, // 13 min
        category: 'instruction',
        note: 'Review safety goggles rule and equipment setup for today’s chemistry experiment.',
      },
      {
        id: 'b90-3',
        order: 3,
        name: 'Hands-On Lab Investigation',
        durationSeconds: 2400, // 40 min
        category: 'groupwork',
        note: 'Record data in lab notebooks. Timer displays remaining lab runtime.',
      },
      {
        id: 'b90-4',
        order: 4,
        name: 'Mid-Period Movement Break',
        durationSeconds: 300, // 5 min
        category: 'break',
        note: 'Stand up, stretch, glass of water. Quick brain refresh.',
      },
      {
        id: 'b90-5',
        order: 5,
        name: 'Data Analysis & Peer Review',
        durationSeconds: 1200, // 20 min
        category: 'independent',
        note: 'Compare lab findings with neighboring group. Graph results on template.',
      },
      {
        id: 'b90-6',
        order: 6,
        name: 'Reflection & Clean-Up',
        durationSeconds: 300, // 5 min
        category: 'review',
        note: 'Return all glassware to station bins and wipe down lab tables.',
      },
    ],
  },
  {
    id: 'workshop-45min',
    title: '45-Minute Workshop & Writing',
    description: 'Balanced workshop structure for reading, writing, or art stations.',
    subject: 'Language Arts / Creative Arts',
    gradeLevel: 'K-12',
    autoAdvance: false,
    warningTimeSeconds: 60,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    segments: [
      {
        id: 'w45-1',
        order: 1,
        name: 'Mini-Lesson Anchor',
        durationSeconds: 600, // 10 min
        category: 'instruction',
        note: 'Model strong dialogue tags in narrative writing.',
      },
      {
        id: 'w45-2',
        order: 2,
        name: 'Independent Work & Conferences',
        durationSeconds: 1500, // 25 min
        category: 'independent',
        note: 'Teacher conducts 1-on-1 writing conferences with Group B.',
      },
      {
        id: 'w45-3',
        order: 3,
        name: 'Author’s Chair & Debrief',
        durationSeconds: 600, // 10 min
        category: 'review',
        note: 'Two volunteers read their favorite passage created today.',
      },
    ],
  },
];

export const CATEGORY_META: Record<string, { label: string; badgeBg: string; text: string; border: string; accent: string }> = {
  warmup: {
    label: 'Warm-Up',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/60',
    text: 'text-amber-800 dark:text-amber-300',
    border: 'border-amber-300 dark:border-amber-700',
    accent: '#f59e0b',
  },
  instruction: {
    label: 'Direct Instruction',
    badgeBg: 'bg-blue-100 dark:bg-blue-950/60',
    text: 'text-blue-800 dark:text-blue-300',
    border: 'border-blue-300 dark:border-blue-700',
    accent: '#3b82f6',
  },
  groupwork: {
    label: 'Group Work',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/60',
    text: 'text-emerald-800 dark:text-emerald-300',
    border: 'border-emerald-300 dark:border-emerald-700',
    accent: '#10b981',
  },
  independent: {
    label: 'Independent Practice',
    badgeBg: 'bg-purple-100 dark:bg-purple-950/60',
    text: 'text-purple-800 dark:text-purple-300',
    border: 'border-purple-300 dark:border-purple-700',
    accent: '#a855f7',
  },
  review: {
    label: 'Review / Exit Ticket',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/60',
    text: 'text-rose-800 dark:text-rose-300',
    border: 'border-rose-300 dark:border-rose-700',
    accent: '#f43f5e',
  },
  break: {
    label: 'Brain Break',
    badgeBg: 'bg-teal-100 dark:bg-teal-950/60',
    text: 'text-teal-800 dark:text-teal-300',
    border: 'border-teal-300 dark:border-teal-700',
    accent: '#14b8a6',
  },
  custom: {
    label: 'Custom Segment',
    badgeBg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-800 dark:text-slate-200',
    border: 'border-slate-300 dark:border-slate-600',
    accent: '#64748b',
  },
};

export function formatTime(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '00:00';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    const hh = String(hours).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}
