/**
 * The five axes of the dashboard's Performance Overview radar. Each is a score
 * from 0 to 100; the formulas over platform + site data land with the API step.
 */
export type AxisId = 'accuracy' | 'speed' | 'coverage' | 'difficulty' | 'consistency';

export interface Axis {
  id: AxisId;
  label: string;
  /** One line shown in the axis tooltip. */
  help: string;
}

export const AXES: readonly Axis[] = [
  { id: 'accuracy', label: 'Accuracy', help: 'How often your submissions are accepted.' },
  { id: 'speed', label: 'Speed', help: 'How quickly you solve problems in contests.' },
  { id: 'coverage', label: 'Coverage', help: 'How many different topics you have solved problems in.' },
  { id: 'difficulty', label: 'Difficulty', help: 'How much of your work is Medium and Hard.' },
  { id: 'consistency', label: 'Consistency', help: 'How many of the last 30 days you practised.' },
];

export type Scores = Record<AxisId, number>;

export const ZERO_SCORES: Scores = { accuracy: 0, speed: 0, coverage: 0, difficulty: 0, consistency: 0 };
