import assert from 'node:assert/strict';
import { it } from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const appUrl = new URL('../app.js', import.meta.url).href;
const connectionUrl = new URL('./connection.js', import.meta.url).href;

async function startApi(databasePath, directory) {
  // Un proceso nuevo por arranque demuestra persistencia fuera de la memoria
  // de Node. El puerto y el archivo son exclusivos de esta prueba.
  const source = `
    import app from ${JSON.stringify(appUrl)};
    import { getDatabase, closeDatabase } from ${JSON.stringify(connectionUrl)};
    getDatabase();
    const server = app.listen(0, '127.0.0.1', () => console.log('PORT:' + server.address().port));
    process.once('SIGTERM', () => server.close(() => {
      closeDatabase();
      process.exit(0);
    }));
  `;
  const child = spawn(process.execPath, ['--input-type=module', '-e', source], {
    cwd: directory,
    env: { ...process.env, DATABASE_PATH: databasePath },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  const timer = setTimeout(() => child.kill('SIGKILL'), 10000);
  let port;
  try {
    port = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', (code) => reject(new Error(`La API terminó antes de iniciar (${code}): ${stderr}`)));
      child.stdout.on('data', (chunk) => {
        stdout += chunk;
        const match = stdout.match(/PORT:(\d+)/);
        if (match) resolve(Number(match[1]));
      });
    });
  } finally {
    clearTimeout(timer);
  }

  return {
    url: `http://127.0.0.1:${port}/api/reservas`,
    async stop() {
      if (child.exitCode !== null || child.signalCode !== null) return;
      const exited = once(child, 'exit');
      const timer = setTimeout(() => child.kill('SIGKILL'), 10000);
      child.kill('SIGTERM');
      try {
        const [code] = await exited;
        assert.equal(code, 0, stderr);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

it('mantiene el contrato HTTP y los cambios después de reiniciar la API con el mismo archivo', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'urbano-api-persistence-'));
  const databasePath = join(directory, 'datos', 'reservas.sqlite');
  let api;
  const request = (path = '', options = {}) => fetch(`${api.url}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
    ...(options.body !== undefined && { body: JSON.stringify(options.body) }),
  });

  try {
    api = await startApi(databasePath, directory);
    const initial = await request();
    assert.equal(initial.status, 200);
    assert.deepEqual(await initial.json(), { success: true, data: [] });
    const values = { fecha: '2099-12-20', hora: '21:30', cantidadPersonas: 3, idCliente: 12 };
    const response = await request('', { method: 'POST', body: values });
    assert.equal(response.status, 201);
    const created = await response.json();
    assert.deepEqual(created, { success: true, data: { id: created.data.id, ...values, estado: 'pendiente' } });
    const { id } = created.data;

    await api.stop();
    api = await startApi(databasePath, directory);
    assert.deepEqual(await (await request(`/${id}`)).json(), created);
    const invalid = await request(`/${id}`, { method: 'PUT', body: { id: 999 } });
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).success, false);
    const update = await request(`/${id}`, { method: 'PUT', body: { estado: 'confirmada', cantidadPersonas: 5 } });
    assert.equal(update.status, 200);
    const updated = await update.json();
    assert.equal(updated.data.estado, 'confirmada');
    assert.equal(updated.data.cantidadPersonas, 5);

    await api.stop();
    api = await startApi(databasePath, directory);
    assert.deepEqual(await (await request(`/${id}`)).json(), updated);
    const removed = await request(`/${id}`, { method: 'DELETE' });
    assert.equal(removed.status, 200);
    assert.deepEqual(await removed.json(), { success: true, data: null });

    await api.stop();
    api = await startApi(databasePath, directory);
    assert.equal((await request(`/${id}`)).status, 404);
    assert.deepEqual(await (await request()).json(), { success: true, data: [] });
    const next = await (await request('', { method: 'POST', body: values })).json();
    assert.ok(next.data.id > id);
  } finally {
    await api?.stop();
    rmSync(directory, { recursive: true, force: true });
  }
});
