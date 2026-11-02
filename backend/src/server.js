// src/server.js
import app from './app.js';
import { closeDatabase, getDatabase } from './database/connection.js';

const PORT = 3001;

getDatabase();

const server = app.listen(PORT, () => {
  console.log(`Servidor de Urbano Cocina Americana corriendo en el puerto ${PORT}`);
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

server.once('error', (error) => {
  closeDatabase();
  console.error('No se pudo iniciar el servidor:', error.message);
  process.exitCode = 1;
});
