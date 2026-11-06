import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { existsSync, copyFileSync, renameSync, unlinkSync } from 'node:fs';
import { backup } from 'node:sqlite';
import {
  getDatabase,
  closeDatabase,
  resolveDatabasePath,
} from '../database/connection.js';
import { hashPassword } from '../services/authService.js';
import { directory } from '../services/imageService.js';
const action = process.argv[2];
const prompt = createInterface({ input: stdin, output: stdout });
try {
  if (action === 'reset') {
    console.log(
      'Detené el backend antes de continuar. Se reiniciarán todos los datos.',
    );
    if (
      (await prompt.question('Escribí REINICIAR para confirmar: ')) !==
      'REINICIAR'
    )
      throw new Error('Reinicio cancelado.');
    const path = resolveDatabasePath();
    if (existsSync(path)) {
      const db = getDatabase();
      const filename = `${path}.backup-${Date.now()}`;
      await backup(db, filename);
      closeDatabase();
      unlinkSync(path);
      for (const suffix of ['-wal', '-shm'])
        if (existsSync(path + suffix)) unlinkSync(path + suffix);
      if (existsSync(directory))
        renameSync(directory, `${directory}.backup-${Date.now()}`);
      console.log(`Copia conservada: ${filename}`);
    }
    getDatabase();
    console.log(
      'Base vacía creada. Ejecutá admin:create para crear el administrador.',
    );
  } else if (action === 'admin') {
    const nombre = await prompt.question('Nombre: '),
      email = (await prompt.question('Email: ')).trim().toLowerCase(),
      telefono = await prompt.question('Teléfono: '),
      password = await prompt.question('Contraseña (8 a 128 caracteres): ');
    if (
      !nombre.trim() ||
      !telefono.trim() ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      password.length < 8 ||
      password.length > 128
    )
      throw new Error('Datos inválidos.');
    getDatabase()
      .prepare(
        "INSERT INTO usuarios(nombre,email,telefono,password,rol) VALUES(?,?,?,?,'admin')",
      )
      .run(nombre.trim(), email, telefono.trim(), hashPassword(password));
    console.log('Administrador creado.');
  } else if (action === 'demo') {
    const db = getDatabase();
    if (
      db.prepare("SELECT id FROM categorias WHERE nombre='Demostración'").get()
    )
      throw new Error(
        'La demostración ya está cargada; no se modificaron datos.',
      );
    db.exec('BEGIN IMMEDIATE');
    try {
      const id = Number(
        db
          .prepare('INSERT INTO categorias(nombre) VALUES(?)')
          .run('Demostración').lastInsertRowid,
      );
      for (const [name, price] of [
        ['Burger demo', 850000],
        ['BBQ demo', 1250000],
        ['Papas demo', 450000],
        ['Sandwich demo', 750000],
      ])
        db.prepare(
          'INSERT INTO productos(nombre,descripcion,precio,idCategoria,destacado) VALUES(?,?,?,?,1)',
        ).run(
          name,
          'Producto ficticio de demostración. No representa la carta real.',
          price,
          id,
        );
      const date = new Date();
      date.setDate(date.getDate() + 7);
      db.prepare(
        "INSERT INTO eventos(nombre,fecha,descripcion,estado) VALUES(?,?,?,'publicado')",
      ).run(
        'Encuentro de demostración',
        date.toISOString().slice(0, 10),
        'Evento ficticio para probar la agenda.',
      );
      db.exec('COMMIT');
      console.log(
        'Demostración cargada. Configurá delivery desde administración antes de habilitarlo.',
      );
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  } else throw new Error('Comando desconocido.');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  prompt.close();
  closeDatabase();
}
