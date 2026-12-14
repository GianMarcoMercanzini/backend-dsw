import { Router } from 'express';
import { 
  inscribirUsuarioIndividual,
  inscribirEquipo,
  obtenerEquiposDelUsuarioAutenticado,
  verificarInscripcion,
  findAll,
  findOne,
  add,
  update,
  remove,
} from './inscripcion.controller.js';
import { requireAuth, requireAdmin } from '../shared/middleware/auth.middleware.js';
import { validateBody, validateParams } from '../shared/middleware/valdiate.middleware.js';
import { idParamsSchema, verificarInscripcionParamsSchema } from '../shared/schemas/common.schemas.js';
import { inscribirEquipoSchema, inscribirIndividualSchema, inscripcionCreateSchema, inscripcionUpdateSchema } from '../shared/schemas/inscripcion.schemas.js';

export const inscripcionRouter = Router();

// Rutas que requieren autenticación
inscripcionRouter.post('/individual', requireAuth, validateBody(inscribirIndividualSchema), inscribirUsuarioIndividual);
inscripcionRouter.post('/equipo', requireAuth, validateBody(inscribirEquipoSchema), inscribirEquipo);
inscripcionRouter.get('/mis-equipos', requireAuth, obtenerEquiposDelUsuarioAutenticado);
inscripcionRouter.get('/verificar/:torneoId/usuario/:usuarioId', requireAuth, validateParams(verificarInscripcionParamsSchema), verificarInscripcion);

// Rutas solo para admin
inscripcionRouter.get('/', requireAdmin, findAll);
inscripcionRouter.get('/:id', requireAdmin, validateParams(idParamsSchema), findOne);
inscripcionRouter.post('/', requireAdmin, validateBody(inscripcionCreateSchema), add);
inscripcionRouter.put('/:id', requireAdmin, validateParams(idParamsSchema), validateBody(inscripcionUpdateSchema), update);
inscripcionRouter.patch('/:id', requireAdmin, validateParams(idParamsSchema), validateBody(inscripcionUpdateSchema), update);
inscripcionRouter.delete('/:id', requireAdmin, validateParams(idParamsSchema), remove);
