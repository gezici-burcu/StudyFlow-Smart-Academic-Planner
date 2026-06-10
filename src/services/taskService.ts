import type { DatabaseConnection, SQLiteBindValue } from '@/database/database';

// Service responsible for task and category CRUD operations in SQLite.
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
  category_name: string | null;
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

// Main export: returns every saved task, keeping the newest tasks first.
export async function getTasks(database: DatabaseConnection): Promise<TaskRecord[]> {
  return database.getAllAsync<TaskRecord>(`
    SELECT tasks.*, categories.name AS category_name
    FROM tasks
    LEFT JOIN categories ON categories.id = tasks.category_id
    ORDER BY tasks.created_at DESC, tasks.id DESC
  `);
}

// Main export: finds or creates a category for a readable task category name.
export async function getOrCreateCategory(
  database: DatabaseConnection,
  categoryName: string,
  color: string,
): Promise<number | null> {
  const normalizedName = categoryName.trim();

  if (!normalizedName) {
    return null;
  }

  await database.runAsync('INSERT OR IGNORE INTO categories (name, color) VALUES (?, ?)', [
    normalizedName,
    color,
  ]);
  const category = await database.getFirstAsync<{ id: number }>(
    'SELECT id FROM categories WHERE name = ?',
    [normalizedName],
  );

  return category?.id ?? null;
}

// Main export: inserts one task and returns its generated SQLite id.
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

// Main export: updates only the task fields supplied by the caller.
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

// Main export: permanently deletes one task by id.
export async function deleteTask(database: DatabaseConnection, taskId: number): Promise<void> {
  await database.runAsync('DELETE FROM tasks WHERE id = ?', [taskId]);
}

// Main export: switches a task between completed and incomplete states.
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
