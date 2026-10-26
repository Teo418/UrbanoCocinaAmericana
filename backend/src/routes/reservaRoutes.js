// src/routes/reservaRoutes.js
import { Router } from 'express';
import reservaController from '../controllers/reservaController.js';

const router = Router();

router.get('/', reservaController.getAll);
router.get('/:id', reservaController.getById);
router.post('/', reservaController.create);
router.put('/:id', reservaController.update);
router.delete('/:id', reservaController.remove);

export default router;
