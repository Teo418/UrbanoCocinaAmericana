// src/app.js
import express from 'express';
import siteRoutes from './routes/siteRoutes.js';
import { session } from './services/authService.js';
import reservaRoutes from './routes/reservaRoutes.js';
import errorHandler from './middlewares/errorHandler.js';

const app = express();

app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    req.headers.origin &&
    ![
      `${req.protocol}://${req.get('host')}`,
      process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
      'http://localhost:4173',
    ].includes(req.headers.origin)
  )
    return res
      .status(403)
      .json({ success: false, message: 'Origen no permitido.' });
  next();
});
app.use(session);
app.use('/api', siteRoutes);

app.use('/api/reservas', reservaRoutes);

// El middleware de errores debe registrarse siempre al final, después de las rutas.
app.use((req, res) =>
  res.status(404).json({ success: false, message: 'Recurso no encontrado.' }),
);
app.use(errorHandler);

export default app;
