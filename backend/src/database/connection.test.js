import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { openDatabase, resolveDatabasePath } from './connection.js';
import { migrate } from './migrate.js';

describe('Configuración y migraciones de SQLite', () => {
  it('resuelve la ruta predeterminada desde backend y permite otra ruta relativa', () => {
    assert.equal(
      resolveDatabasePath(''),
      fileURLToPath(new URL('../../data/urbano.sqlite', import.meta.url)),
    );
    assert.equal(
      resolveDatabasePath('otra/base.sqlite'),
      fileURLToPath(new URL('../../otra/base.sqlite', import.meta.url)),
    );
    assert.equal(resolveDatabasePath(':memory:'), ':memory:');
  });

  it('crea el esquema y permite volver a aplicar las migraciones sin borrar datos', () => {
    const database = openDatabase(':memory:');
    try {
      database
        .prepare(
          "INSERT OR IGNORE INTO usuarios(id,nombre,email,telefono,password,rol) VALUES(12,'Prueba','prueba12@example.test','123','unused','cliente')",
        )
        .run();
      database
        .prepare(
          `
        INSERT INTO reservas (fecha, hora, cantidadPersonas, idCliente)
        VALUES (?, ?, ?, ?)
      `,
        )
        .run('2099-12-20', '21:00', 3, 12);
      migrate(database);
      assert.equal(
        database.prepare('PRAGMA user_version').get().user_version,
        3,
      );
      assert.equal(
        database.prepare('SELECT COUNT(*) AS total FROM reservas').get().total,
        1,
      );
      assert.equal(
        database.prepare('SELECT estado FROM reservas').get().estado,
        'pendiente',
      );
    } finally {
      database.close();
    }
  });

  it('al sumar sedes conserva la dirección que ya había cargado administración', () => {
    const database = new DatabaseSync(':memory:');
    try {
      for (const file of ['001-create-reservas.sql', '002-site.sql'])
        database.exec(
          readFileSync(new URL(`./migrations/${file}`, import.meta.url), 'utf8'),
        );
      database.exec(
        "UPDATE configuracion SET direccion='Otra 123'; PRAGMA user_version = 2;",
      );
      migrate(database);
      assert.deepEqual(
        database
          .prepare('SELECT direccion FROM sedes ORDER BY id')
          .all()
          .map((sede) => sede.direccion),
        ['Otra 123', 'José A. Cabrera 5502', 'Montañeses 2298'],
      );
    } finally {
      database.close();
    }
  });

  it('rechaza una versión futura sin cambiarla ni dejar una transacción abierta', () => {
    const database = new DatabaseSync(':memory:');
    try {
      database.exec('PRAGMA user_version = 4;');
      assert.throws(() => migrate(database), /este backend admite hasta la 3/);
      assert.equal(
        database.prepare('PRAGMA user_version').get().user_version,
        4,
      );
      assert.equal(database.isTransaction, false);
    } finally {
      database.close();
    }
  });

  it('revierte una migración fallida y conserva el contenido preexistente', () => {
    const database = new DatabaseSync(':memory:');
    try {
      database.exec(
        "CREATE TABLE reservas (nota TEXT); INSERT INTO reservas VALUES ('conservar');",
      );
      assert.throws(() => migrate(database), /already exists/);
      assert.equal(
        database.prepare('PRAGMA user_version').get().user_version,
        0,
      );
      assert.equal(
        database.prepare('SELECT nota FROM reservas').get().nota,
        'conservar',
      );
      assert.equal(database.isTransaction, false);
    } finally {
      database.close();
    }
  });
});
