// src/app.js
import express from 'express';
import reservaRoutes from './routes/reservaRoutes.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();

app.use(express.json());

app.use('/api/reservas', reservaRoutes);

// El middleware de errores debe registrarse siempre al final, después de las rutas.
app.use(errorHandler);

export default app;
