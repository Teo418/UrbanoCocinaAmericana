import { readFileSync } from 'node:fs';

const migrations = [
  {
    version: 1,
    file: new URL('./migrations/001-create-reservas.sql', import.meta.url),
  },
  { version: 2, file: new URL('./migrations/002-site.sql', import.meta.url) },
  { version: 3, file: new URL('./migrations/003-sedes.sql', import.meta.url) },
];

export function migrate(database) {
  database.exec('BEGIN IMMEDIATE;');
  try {
    const { user_version: currentVersion } = database
      .prepare('PRAGMA user_version')
      .get();
    const latestVersion = migrations.at(-1).version;
    if (currentVersion > latestVersion) {
      throw new Error(
        `La base de datos usa la versión ${currentVersion}; este backend admite hasta la ${latestVersion}.`,
      );
    }

    for (const migration of migrations) {
      if (migration.version <= currentVersion) continue;
      database.exec(readFileSync(migration.file, 'utf8'));
      database.exec(`PRAGMA user_version = ${migration.version};`);
    }
    database.exec('COMMIT;');
  } catch (error) {
    database.exec('ROLLBACK;');
    throw error;
  }
}
