export const DATABASE_NAME = 'studyflow.db';

export type SQLiteBindValue = string | number | null | Uint8Array;
export type SQLiteBindParams = SQLiteBindValue[] | Record<string, SQLiteBindValue>;

// Matches the subset of expo-sqlite used by the database and service layers.
export type DatabaseConnection = {
  execAsync(source: string): Promise<void>;
  getAllAsync<T>(source: string, params?: SQLiteBindParams): Promise<T[]>;
  runAsync(
    source: string,
    params?: SQLiteBindParams,
  ): Promise<{ lastInsertRowId: number; changes: number }>;
};

// Creates the initial StudyFlow schema after an expo-sqlite database is opened.
export async function initDatabase(database: DatabaseConnection): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category_id INTEGER,
      deadline TEXT,
      importance INTEGER NOT NULL DEFAULT 0,
      difficulty INTEGER NOT NULL DEFAULT 0,
      estimated_time INTEGER NOT NULL DEFAULT 0,
      postpone_count INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER,
      scheduled_at TEXT NOT NULL,
      duration INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setting_key TEXT NOT NULL UNIQUE,
      setting_value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS calendar_markers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      marker_date TEXT NOT NULL,
      label TEXT,
      color TEXT,
      task_id INTEGER,
      FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE
    );
  `);
}
