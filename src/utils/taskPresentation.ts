import type { Intensity } from '@/data/mockData';
import type { TaskRecord } from '@/services/taskService';
import { calculatePriorityScore } from '@/utils/calculatePriorityScore';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

// Yardimci: SQLite gorev alanlarini mevcut StudyFlow oncelik formulune esler.
export function getTaskPriorityScore(task: TaskRecord): number {
  return calculatePriorityScore({
    urgency: task.importance,
    effort: task.difficulty,
    intensity: getTaskIntensity(task),
  });
}

// Gorsel odak rozetini kayitli gorevin oneminden turetir.
export function getTaskIntensity(task: TaskRecord): Intensity {
  if (task.importance >= 4) {
    return 'High';
  }
  if (task.importance >= 2) {
    return 'Medium';
  }
  return 'Low';
}

// Mumkunse gorev teslim tarihini yerel tarihe ayristirir.
export function getTaskDeadlineDate(task: TaskRecord): Date | null {
  if (!task.deadline) {
    return null;
  }

  const datePart = task.deadline.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const parsedDate = datePart ? new Date(`${datePart}T00:00:00`) : new Date(task.deadline);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

// YYYY-MM-DD biciminde kararli bir yerel takvim anahtari dondurur.
export function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Aktif gorevin bugun teslim, gecikmis veya uc gun icinde teslim olup olmadigini kontrol eder.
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
