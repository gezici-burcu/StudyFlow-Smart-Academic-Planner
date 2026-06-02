import type { DatabaseConnection, SQLiteBindValue } from '@/database/database';

export type TaskRecord = {
  id: number;
  title: string;
  category_id: number | null;
  deadline: string | null;
  importance: number;
  difficulty: number;
  estimated_time: number;
  postpone_count: number;
  is_completed: number;
  created_at: string;
};

export type AddTaskInput = {
  title: string;
  categoryId?: number | null;
  deadline?: string | null;
  importance?: number;
  difficulty?: number;
  estimatedTime?: number;
  postponeCount?: number;
};

export type UpdateTaskInput = Partial<AddTaskInput>;

// Returns every saved task, keeping the newest tasks first.
export async function getTasks(database: DatabaseConnection): Promise<TaskRecord[]> {
  return database.getAllAsync<TaskRecord>('SELECT * FROM tasks ORDER BY created_at DESC, id DESC');
}

// Inserts one task and returns its generated SQLite id.
export async function addTask(database: DatabaseConnection, task: AddTaskInput): Promise<number> {
  const result = await database.runAsync(
    `INSERT INTO tasks (
      title,
      category_id,
      deadline,
      importance,
      difficulty,
      estimated_time,
      postpone_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      task.title,
      task.categoryId ?? null,
      task.deadline ?? null,
      task.importance ?? 0,
      task.difficulty ?? 0,
      task.estimatedTime ?? 0,
      task.postponeCount ?? 0,
    ],
  );

  return result.lastInsertRowId;
}

// Updates only the task fields supplied by the caller.
export async function updateTask(
  database: DatabaseConnection,
  taskId: number,
  task: UpdateTaskInput,
): Promise<void> {
  const updates: string[] = [];
  const values: SQLiteBindValue[] = [];

  addUpdate(updates, values, 'title', task.title);
  addUpdate(updates, values, 'category_id', task.categoryId);
  addUpdate(updates, values, 'deadline', task.deadline);
  addUpdate(updates, values, 'importance', task.importance);
  addUpdate(updates, values, 'difficulty', task.difficulty);
  addUpdate(updates, values, 'estimated_time', task.estimatedTime);
  addUpdate(updates, values, 'postpone_count', task.postponeCount);

  if (updates.length === 0) {
    return;
  }

  await database.runAsync(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, [...values, taskId]);
}

// Permanently deletes one task by id.
export async function deleteTask(database: DatabaseConnection, taskId: number): Promise<void> {
  await database.runAsync('DELETE FROM tasks WHERE id = ?', [taskId]);
}

// Switches a task between completed and incomplete states.
export async function toggleTaskCompleted(database: DatabaseConnection, taskId: number): Promise<void> {
  await database.runAsync(
    'UPDATE tasks SET is_completed = CASE is_completed WHEN 0 THEN 1 ELSE 0 END WHERE id = ?',
    [taskId],
  );
}

function addUpdate(
  updates: string[],
  values: SQLiteBindValue[],
  column: string,
  value: SQLiteBindValue | undefined,
): void {
  if (value !== undefined) {
    updates.push(`${column} = ?`);
    values.push(value);
  }
}
