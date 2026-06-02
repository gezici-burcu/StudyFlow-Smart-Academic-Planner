import type { DatabaseConnection } from '@/database/database';

export type StudySessionRecord = {
  id: number;
  task_id: number | null;
  start_time: string | null;
  duration: number;
  is_completed: number;
  created_at: string;
};

export type AddStudySessionInput = {
  taskId: number;
  startTime: string;
  duration: number;
};

// Returns completed study sessions with the newest entries first.
export async function getStudySessions(database: DatabaseConnection): Promise<StudySessionRecord[]> {
  return database.getAllAsync<StudySessionRecord>(`
    SELECT id, task_id, start_time, duration, is_completed, created_at
    FROM study_sessions
    WHERE is_completed = 1
    ORDER BY start_time DESC, id DESC
  `);
}

// Saves one completed Pomodoro work session.
export async function addStudySession(
  database: DatabaseConnection,
  session: AddStudySessionInput,
): Promise<number> {
  const result = await database.runAsync(
    `INSERT INTO study_sessions (task_id, scheduled_at, start_time, duration, is_completed)
     VALUES (?, ?, ?, ?, 1)`,
    [session.taskId, session.startTime, session.startTime, session.duration],
  );

  return result.lastInsertRowId;
}

// Returns the total completed study minutes recorded today.
export async function getTodayStudyMinutes(database: DatabaseConnection): Promise<number> {
  const result = await database.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(duration) AS total
     FROM study_sessions
     WHERE is_completed = 1
       AND DATE(start_time, 'localtime') = DATE('now', 'localtime')`,
  );

  return result?.total ?? 0;
}

// Returns all completed study minutes stored locally.
export async function getTotalStudyMinutes(database: DatabaseConnection): Promise<number> {
  const result = await database.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(duration) AS total FROM study_sessions WHERE is_completed = 1',
  );

  return result?.total ?? 0;
}
