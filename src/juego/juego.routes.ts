import { Router } from "express";
import {  
  findAll, 
  findOne, 
  add, 
  update, 
  remove,
  obtenerJuegoConTorneos,
  obtenerTorneosActivosPorJuego,
  obtenerTorneosFinalizadosPorJuego
} from "./juego.controller.js";

import { requireAuth, requireAdmin } from "../shared/middleware/auth.middleware.js";
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js";
import { idParamsSchema, juegoIdParamsSchema } from "../shared/schemas/common.schemas.js";
import { juegoCreateSchema, juegoUpdateSchema } from "../shared/schemas/juego.schemas.js";


export const juegoRouter = Router()

//cualquier usuario autenticado puede consultar juegos y sus torneos.
juegoRouter.get('/', requireAuth, findAll);
juegoRouter.get('/:id', requireAuth, validateParams(idParamsSchema), findOne);
juegoRouter.get('/:id/torneos', requireAuth, validateParams(idParamsSchema), obtenerJuegoConTorneos);
juegoRouter.get('/:juegoId/torneos/activos', requireAuth, validateParams(juegoIdParamsSchema), obtenerTorneosActivosPorJuego);
juegoRouter.get('/:juegoId/torneos/finalizados', requireAuth, validateParams(juegoIdParamsSchema), obtenerTorneosFinalizadosPorJuego);

//solamente administradores pueden crear, modificar o eliminar juegos.
juegoRouter.post('/', requireAuth, requireAdmin, validateBody(juegoCreateSchema), add);
juegoRouter.put('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), validateBody(juegoUpdateSchema), update);
juegoRouter.delete('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), remove);
