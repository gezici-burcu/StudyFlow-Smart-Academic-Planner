import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'studyflow.db';

export type SQLiteBindValue = string | number | null | Uint8Array;

// Veritabani ve servis katmanlarinin kullandigi expo-sqlite alt kumesiyle eslesir.
export type DatabaseConnection = Pick<
  SQLiteDatabase,
  'execAsync' | 'getAllAsync' | 'getFirstAsync' | 'runAsync'
>;

// expo-sqlite yerel dosyayi actiktan sonra SQLite veritabanini baslatir.
export async function initDatabase(database: DatabaseConnection): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- Core tables store categories, tasks, completed study sessions, settings, and calendar markers.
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
      scheduled_at TEXT,
      start_time TEXT NOT NULL,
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

  await addColumnIfMissing(database, 'study_sessions', 'start_time', 'TEXT');
}

// Onceki proje asamalarinda olusturulan veritabanlarini bozmadan sema sutunu ekler.
async function addColumnIfMissing(
  database: DatabaseConnection,
  tableName: string,
  columnName: string,
  columnType: string,
): Promise<void> {
  const columns = await database.getAllAsync<{ name: string }>(`PRAGMA table_info(${tableName})`);

  if (!columns.some((column) => column.name === columnName)) {
    await database.execAsync(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnType}`);
  }
}
