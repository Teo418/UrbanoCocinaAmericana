import { after, afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import reservas from './reservaService.js';
import repository from '../repositories/reservaRepository.js';
import { getDatabase, closeDatabase } from '../database/connection.js';

const previousDatabasePath = process.env.DATABASE_PATH;
process.env.DATABASE_PATH = ':memory:';
for (const id of [1, 12])
  getDatabase()
    .prepare(
      "INSERT INTO usuarios(id,nombre,email,telefono,password,rol) VALUES(?,'Prueba',?,'123','unused','cliente')",
    )
    .run(id, `prueba${id}@example.test`);

after(() => {
  closeDatabase();
  if (previousDatabasePath === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = previousDatabasePath;
});

const valid = {
  fecha: '2099-12-20',
  hora: '21:30',
  cantidadPersonas: 2,
  idCliente: 1,
  sede: 'Palermo',
};
const badRequest = (error) => error.statusCode === 400;

afterEach(() => {
  for (const reserva of [...repository.findAll()])
    repository.remove(reserva.id);
});

describe('Validación y CRUD de reservas', () => {
  it('crea, consulta, actualiza parcialmente y elimina una reserva', () => {
    const created = reservas.crear({
      ...valid,
      cantidadPersonas: '3',
      idCliente: '12',
      hora: '20:15:00',
    });
    assert.equal(created.estado, 'pendiente');
    assert.equal(created.cantidadPersonas, 3);
    assert.equal(created.idCliente, 12);
    assert.equal(created.hora, '20:15');
    assert.equal(reservas.obtenerTodas().length, 1);
    assert.deepEqual(reservas.obtenerPorId(String(created.id)), created);
    const updated = reservas.actualizar(created.id, { estado: 'confirmada' });
    assert.equal(updated.estado, 'confirmada');
    assert.equal(updated.fecha, valid.fecha);
    assert.deepEqual(reservas.eliminar(created.id), updated);
    assert.deepEqual(reservas.obtenerTodas(), []);
    assert.throws(() => reservas.obtenerPorId(created.id), { statusCode: 404 });
  });

  for (const body of [
    null,
    [],
    'reserva',
    {},
    { ...valid, id: 9 },
    { ...valid, fecha: '2099-02-30' },
    { ...valid, fecha: '2000-01-01' },
    { ...valid, hora: '24:00' },
    { ...valid, hora: '20:99' },
    { ...valid, cantidadPersonas: -1 },
    { ...valid, cantidadPersonas: 1.5 },
    { ...valid, cantidadPersonas: true },
    { ...valid, cantidadPersonas: '1e2' },
    { ...valid, idCliente: 0 },
    { ...valid, estado: 'desconocido' },
    { ...valid, sede: '' },
    { ...valid, sede: 'Inexistente' },
  ]) {
    it(`rechaza datos inválidos sin crear registros: ${JSON.stringify(body)}`, () => {
      assert.throws(() => reservas.crear(body), badRequest);
      assert.equal(reservas.obtenerTodas().length, 0);
    });
  }

  it('valida las ediciones antes de mutar y mantiene el identificador', () => {
    const created = reservas.crear(valid);
    const snapshot = { ...created };
    for (const invalid of [
      { id: 99 },
      { cantidadPersonas: 0 },
      { fecha: '2099-02-29' },
      { hora: '99:00' },
      { idCliente: false },
      { estado: 'inexistente' },
      { sede: 'Inexistente' },
      null,
      [],
    ]) {
      assert.throws(() => reservas.actualizar(created.id, invalid), badRequest);
      assert.deepEqual({ ...reservas.obtenerPorId(created.id) }, snapshot);
    }
    const updated = reservas.actualizar(created.id, {
      campoExtra: 'ignorado',
      fecha: '2000-01-01',
    });
    assert.equal(updated.fecha, '2000-01-01');
    assert.equal(updated.id, snapshot.id);
    assert.equal(Object.hasOwn(updated, 'campoExtra'), false);
  });

  it('conserva la sede de una reserva aunque después se elimine', () => {
    const db = getDatabase();
    db.exec("INSERT INTO sedes(nombre,direccion) VALUES('Temporal','Calle 1')");
    const { id } = reservas.crear({ ...valid, sede: 'Temporal' });
    db.exec("DELETE FROM sedes WHERE nombre='Temporal'");
    const updated = reservas.actualizar(id, { estado: 'confirmada' });
    assert.equal(updated.sede, 'Temporal');
    assert.throws(
      () => reservas.crear({ ...valid, sede: 'Temporal' }),
      badRequest,
    );
  });

  it('acepta fechas bisiestas reales e ignora campos ajenos al recurso', () => {
    const created = reservas.crear({
      ...valid,
      fecha: '2096-02-29',
      admin: true,
    });
    assert.equal(created.fecha, '2096-02-29');
    assert.equal(Object.hasOwn(created, 'admin'), false);
  });

  it('devuelve 404 al actualizar o eliminar un ID inexistente', () => {
    assert.throws(() => reservas.actualizar(99999, valid), { statusCode: 404 });
    assert.throws(() => reservas.eliminar(99999), { statusCode: 404 });
  });
});
