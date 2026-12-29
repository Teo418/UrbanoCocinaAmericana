import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../database/connection.js';
import { createReservaRepository } from './reservaRepository.js';
import Reserva from '../models/Reserva.js';

const valid = {
  fecha: '2099-12-20',
  hora: '21:30',
  cantidadPersonas: 2,
  idCliente: 12,
  sede: 'Palermo',
};
let database;
let repository;

beforeEach(() => {
  database = openDatabase(':memory:');
  database
    .prepare(
      "INSERT OR IGNORE INTO usuarios(id,nombre,email,telefono,password,rol) VALUES(12,'Prueba','prueba12@example.test','123','unused','cliente')",
    )
    .run();
  repository = createReservaRepository(() => database);
});

afterEach(() => database.close());

describe('Repositorio de reservas con SQLite', () => {
  it('mantiene el contrato del recurso y devuelve datos independientes de la conexión', () => {
    const created = repository.create(valid);
    assert.ok(created instanceof Reserva);
    assert.deepEqual(
      { ...created },
      { id: created.id, ...valid, estado: 'pendiente' },
    );
    assert.deepEqual(repository.findAll(), [created]);
    created.estado = 'cancelada';
    assert.equal(repository.findById(String(created.id)).estado, 'pendiente');
  });

  it('actualiza campos permitidos, conserva el ID y elimina devolviendo la reserva anterior', () => {
    const created = repository.create(valid);
    const updated = repository.update(created.id, {
      estado: 'confirmada',
      id: 999,
      extra: 'ignorado',
    });
    assert.equal(updated.id, created.id);
    assert.equal(updated.estado, 'confirmada');
    assert.equal(updated.fecha, valid.fecha);
    assert.equal(Object.hasOwn(updated, 'extra'), false);
    assert.deepEqual(repository.remove(created.id), updated);
    assert.deepEqual(repository.findAll(), []);
    assert.equal(repository.findById(created.id), null);
  });

  it('trata identificadores inválidos como inexistentes y no los interpreta como SQL', () => {
    const created = repository.create(valid);
    for (const id of [
      0,
      -1,
      1.5,
      'inexistente',
      '1 OR 1=1',
      Infinity,
      NaN,
      Number.MAX_SAFE_INTEGER + 1,
    ]) {
      assert.equal(repository.findById(id), null);
      assert.equal(repository.update(id, { estado: 'cancelada' }), null);
      assert.equal(repository.remove(id), null);
    }
    assert.deepEqual(repository.findAll(), [created]);
  });

  for (const invalid of [
    { fecha: '2099-02-30' },
    { fecha: '20-12-2099' },
    { hora: '24:00' },
    { hora: '21:99' },
    { cantidadPersonas: 0 },
    { cantidadPersonas: 1.5 },
    { cantidadPersonas: Number.MAX_SAFE_INTEGER + 1 },
    { idCliente: 0 },
    { estado: 'desconocido' },
    { estado: null },
    { fecha: "2099-12-20'); DROP TABLE reservas; --" },
  ]) {
    it(`protege los datos también con restricciones de la tabla: ${JSON.stringify(invalid)}`, () => {
      assert.throws(() => repository.create({ ...valid, ...invalid }));
      assert.deepEqual(repository.findAll(), []);
    });
  }

  it('conserva altas, modificaciones, bajas e IDs al cerrar y volver a abrir el archivo', () => {
    const directory = mkdtempSync(join(tmpdir(), 'urbano-repository-'));
    const filename = join(directory, 'nueva-carpeta', 'reservas.sqlite');
    let disk;
    try {
      disk = openDatabase(filename);
      disk
        .prepare(
          "INSERT OR IGNORE INTO usuarios(id,nombre,email,telefono,password,rol) VALUES(12,'Prueba','prueba12@example.test','123','unused','cliente')",
        )
        .run();
      const persisted = createReservaRepository(() => disk);
      const first = persisted.create(valid);
      assert.equal(existsSync(filename), true);
      assert.equal(
        disk.prepare('PRAGMA journal_mode').get().journal_mode,
        'wal',
      );

      disk.close();
      disk = openDatabase(filename);
      assert.deepEqual(persisted.findById(first.id), first);
      const updated = persisted.update(first.id, {
        estado: 'confirmada',
        cantidadPersonas: 4,
      });

      disk.close();
      disk = openDatabase(filename);
      assert.deepEqual(persisted.findById(first.id), updated);
      persisted.remove(first.id);

      disk.close();
      disk = openDatabase(filename);
      assert.deepEqual(persisted.findAll(), []);
      const next = persisted.create(valid);
      assert.ok(
        next.id > first.id,
        'No se reutilizan IDs eliminados después de reiniciar',
      );
    } finally {
      if (disk?.isOpen) disk.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
