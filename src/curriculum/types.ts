import type { ExerciseSpec, Visual } from '@/exercises/types';
import type { AchievementId } from '@/store/progress';

export interface TeachStep {
  kind: 'teach';
  title: string;
  /** Paragraphs separated by blank lines; **bold** is supported. */
  body: string;
  visual?: Visual;
}

export interface PracticeStep {
  kind: 'practice';
  spec: ExerciseSpec;
  count: number;
}

export type LessonStep = TeachStep | PracticeStep;

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  steps: LessonStep[];
}

export interface Unit {
  id: string;
  /** Graded-exam equivalent shown as a badge (e.g. "Prep", "Grade 1"). */
  grade: string;
  title: string;
  description: string;
  color: string;
  icon: 'eye' | 'music' | 'timer' | 'piano' | 'book' | 'key' | 'stack' | 'waveform' | 'sparkles' | 'pencil' | 'trophy' | 'target';
  badge?: AchievementId;
  lessons: Lesson[];
}
