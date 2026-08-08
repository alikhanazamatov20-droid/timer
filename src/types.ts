export type SegmentCategory = 'warmup' | 'instruction' | 'groupwork' | 'independent' | 'review' | 'break' | 'custom';

export interface LessonSegment {
  id: string;
  name: string;
  durationSeconds: number;
  order: number;
  note?: string;
  category: SegmentCategory;
  color?: string; // Optional custom Tailwind color hex or class name
}

export interface LessonPlan {
  id: string;
  title: string;
  description?: string;
  subject?: string;
  gradeLevel?: string;
  segments: LessonSegment[];
  autoAdvance: boolean;
  warningTimeSeconds: number; // e.g., 60 seconds remaining warning chime/color change
  createdAt: number;
  updatedAt: number;
}

export type SoundType = 'chime' | 'gong' | 'digital' | 'marimba' | 'none';

export interface SoundSettings {
  enabled: boolean;
  soundType: SoundType;
  volume: number; // 0 to 1
  playWarningChime: boolean;
  warningTimeSeconds: number;
}

export type DisplayTheme = 'dark-projection' | 'light-clean' | 'warm-amber' | 'high-contrast';
