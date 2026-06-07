import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { env } from "../config/env";

let instance: Database.Database | null = null;

/**
 * Returns the process-wide better-sqlite3 connection (created on first use).
 * better-sqlite3 is synchronous, which keeps the query/count code simple.
 */
export function getDb(): Database.Database {
  if (instance) return instance;

  fs.mkdirSync(path.dirname(env.dbPath), { recursive: true });

  const db = new Database(env.dbPath);
  // WAL → better read concurrency; FK enforcement for the join table.
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  instance = db;
  return db;
}

export function closeDb(): void {
  instance?.close();
  instance = null;
}
