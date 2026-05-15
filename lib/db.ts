import Database from 'better-sqlite3';
import path from 'path';
import type { Task, TaskInput } from '@/types/task';

const db = new Database(path.join(process.cwd(), 'tasks.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT,
    status      TEXT    NOT NULL DEFAULT 'todo'
                  CHECK(status IN ('todo','in-progress','done')),
    priority    TEXT    NOT NULL DEFAULT 'medium'
                  CHECK(priority IN ('low','medium','high')),
    due_date    TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

export function getAllTasks(): Task[] {
  return db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all() as Task[];
}

export function createTask(input: TaskInput): Task {
  const result = db.prepare(`
    INSERT INTO tasks (title, description, status, priority, due_date)
    VALUES (@title, @description, @status, @priority, @due_date)
  `).run(input);
  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid) as Task;
}

export function updateTask(id: number, input: Partial<TaskInput>): Task | null {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;
  if (!task) return null;

  const merged = { ...task, ...input };
  db.prepare(`
    UPDATE tasks SET
      title       = @title,
      description = @description,
      status      = @status,
      priority    = @priority,
      due_date    = @due_date,
      updated_at  = datetime('now')
    WHERE id = @id
  `).run({ ...merged, id });

  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task;
}

export function deleteTask(id: number): boolean {
  return db.prepare('DELETE FROM tasks WHERE id = ?').run(id).changes > 0;
}
