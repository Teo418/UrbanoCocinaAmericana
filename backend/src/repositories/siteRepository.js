import { getDatabase } from '../database/connection.js';
export const all = (sql, ...args) =>
  getDatabase()
    .prepare(sql)
    .all(...args);
export const one = (sql, ...args) =>
  getDatabase()
    .prepare(sql)
    .get(...args);
export const run = (sql, ...args) =>
  getDatabase()
    .prepare(sql)
    .run(...args);
export function transaction(fn) {
  const db = getDatabase();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
