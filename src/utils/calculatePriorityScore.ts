import type { StudyTask } from '@/data/mockData';

const intensityWeights = { Low: 1, Medium: 2, High: 3 } as const;
type PriorityTask = Pick<StudyTask, 'urgency' | 'effort' | 'intensity'>;

// Utility: converts urgency, effort, and focus intensity into a numeric priority score.
export function calculatePriorityScore(task: PriorityTask) {
  return task.urgency * 3 + task.effort * 2 + intensityWeights[task.intensity];
}
