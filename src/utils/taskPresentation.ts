import type { Intensity } from '@/data/mockData';
import type { TaskRecord } from '@/services/taskService';
import { calculatePriorityScore } from '@/utils/calculatePriorityScore';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

// Utility: maps SQLite task fields to the existing StudyFlow priority formula.
export function getTaskPriorityScore(task: TaskRecord): number {
  return calculatePriorityScore({
    urgency: task.importance,
    effort: task.difficulty,
    intensity: getTaskIntensity(task),
  });
}

// Derives the visual focus badge from a saved task's importance.
export function getTaskIntensity(task: TaskRecord): Intensity {
  if (task.importance >= 4) {
    return 'High';
  }
  if (task.importance >= 2) {
    return 'Medium';
  }
  return 'Low';
}

// Parses a task deadline into a local date when possible.
export function getTaskDeadlineDate(task: TaskRecord): Date | null {
  if (!task.deadline) {
    return null;
  }

  const datePart = task.deadline.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const parsedDate = datePart ? new Date(`${datePart}T00:00:00`) : new Date(task.deadline);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

// Returns a stable local calendar key in YYYY-MM-DD format.
export function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Checks whether an active task is due today, overdue, or due in the next three days.
export function isApproachingTask(task: TaskRecord, today = new Date()): boolean {
  if (task.is_completed) {
    return false;
  }

  const deadline = getTaskDeadlineDate(task);
  if (!deadline) {
    return false;
  }

  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const finalApproachingDay = new Date(startOfToday.getTime() + DAY_IN_MILLISECONDS * 3);
  return deadline <= finalApproachingDay;
}
