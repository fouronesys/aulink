import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

function resolveDataDir(): string {
  if (process.env.DATA_DIR) {
    return path.resolve(process.env.DATA_DIR);
  }
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
      return path.join(dir, "data");
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(process.cwd(), "data");
}

export const DATA_DIR = resolveDataDir();
export const DB_PATH = process.env.SQLITE_DB_PATH
  ? path.resolve(process.env.SQLITE_DB_PATH)
  : path.join(DATA_DIR, "aulink.db");

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const sqlite: Database.Database = new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

function ensureSchema(conn: Database.Database) {
  conn.exec(`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      sid TEXT PRIMARY KEY NOT NULL,
      sess TEXT NOT NULL,
      expire INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS IDX_session_expire ON sessions (expire);

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'estudiante',
      first_name TEXT,
      last_name TEXT,
      bio TEXT,
      phone TEXT,
      profile_image_url TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS verification_codes (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      purpose TEXT NOT NULL,
      target_email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used_at INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS IDX_verification_user_purpose ON verification_codes (user_id, purpose);

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      objectives TEXT NOT NULL DEFAULT '[]',
      reading_time_minutes INTEGER NOT NULL DEFAULT 10,
      attachment_url TEXT,
      attachment_name TEXT,
      teacher_key TEXT,
      is_enabled INTEGER NOT NULL DEFAULT 0,
      available_from TEXT,
      is_completed_by_student INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_plan_modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      start_date TEXT,
      end_date TEXT,
      is_enabled INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_plan_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      module_id INTEGER NOT NULL REFERENCES study_plan_modules(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      item_type TEXT NOT NULL DEFAULT 'topic',
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      assignment_id INTEGER,
      notes TEXT,
      target_date TEXT,
      is_enabled INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      assignment_type TEXT NOT NULL DEFAULT 'tarea',
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      due_date TEXT,
      max_score INTEGER NOT NULL DEFAULT 100,
      attachment_url TEXT,
      attachment_name TEXT,
      questions TEXT NOT NULL DEFAULT '[]',
      time_limit_minutes INTEGER,
      is_secure_exam INTEGER NOT NULL DEFAULT 0,
      block_copy_paste INTEGER NOT NULL DEFAULT 0,
      require_fullscreen INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER,
      teacher_notes TEXT,
      is_enabled INTEGER NOT NULL DEFAULT 0,
      available_from TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      assignment_id INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
      student_name TEXT NOT NULL,
      answer_text TEXT NOT NULL DEFAULT '',
      answers TEXT NOT NULL DEFAULT '[]',
      file_url TEXT,
      file_name TEXT,
      file_content_type TEXT,
      started_at INTEGER,
      duration_seconds INTEGER,
      auto_submitted INTEGER NOT NULL DEFAULT 0,
      tab_switch_count INTEGER NOT NULL DEFAULT 0,
      fullscreen_exit_count INTEGER NOT NULL DEFAULT 0,
      copy_attempt_count INTEGER NOT NULL DEFAULT 0,
      security_log TEXT NOT NULL DEFAULT '[]',
      score INTEGER,
      feedback TEXT,
      status TEXT NOT NULL DEFAULT 'entregada',
      submitted_at INTEGER NOT NULL,
      graded_at INTEGER
    );
  `);

  // Safe additive column migration for existing SQLite databases (dev & CapRover)
  const userCols = conn
    .prepare("PRAGMA table_info(users)")
    .all() as Array<{ name: string }>;
  if (!userCols.some((c) => c.name === "bio")) {
    conn.exec("ALTER TABLE users ADD COLUMN bio TEXT");
  }
  if (!userCols.some((c) => c.name === "phone")) {
    conn.exec("ALTER TABLE users ADD COLUMN phone TEXT");
  }
}

ensureSchema(sqlite);

export const db = drizzle(sqlite, { schema });

export * from "./schema";
export { seedCurriculum, CURRICULUM_VERSION } from "./seedCurriculum";
