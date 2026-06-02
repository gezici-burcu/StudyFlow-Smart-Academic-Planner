import type { StudyTask } from '@/data/mockData';

const intensityWeights = { Low: 1, Medium: 2, High: 3 } as const;
type PriorityTask = Pick<StudyTask, 'urgency' | 'effort' | 'intensity'>;

// Calculates a stable priority score from urgency, effort, and focus intensity.
export function calculatePriorityScore(task: PriorityTask) {
  return task.urgency * 3 + task.effort * 2 + intensityWeights[task.intensity];
}
