import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { migrate } from './migrate.js';

const backendDirectory = fileURLToPath(new URL('../../', import.meta.url));
let connection;

export function resolveDatabasePath(configuredPath = process.env.DATABASE_PATH) {
  const databasePath = configuredPath?.trim() || 'data/urbano.sqlite';
  return databasePath === ':memory:' ? databasePath : resolve(backendDirectory, databasePath);
}

export function openDatabase(configuredPath) {
  const databasePath = resolveDatabasePath(configuredPath);
  if (databasePath !== ':memory:') mkdirSync(dirname(databasePath), { recursive: true });

  const database = new DatabaseSync(databasePath, {
    timeout: 5000,
    enableForeignKeyConstraints: true,
  });

  try {
    database.exec('PRAGMA journal_mode = WAL;');
    migrate(database);
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

export function getDatabase() {
  if (!connection) connection = openDatabase();
  return connection;
}

export function closeDatabase() {
  if (connection?.isOpen) connection.close();
  connection = undefined;
}
