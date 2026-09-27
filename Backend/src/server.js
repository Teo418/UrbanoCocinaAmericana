// src/server.js
import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor de Urbano Cocina Americana corriendo en el puerto ${PORT}`);
});
