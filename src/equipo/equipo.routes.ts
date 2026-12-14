import { Router } from "express";
import { 
  findAll, 
  findOne, 
  add, 
  update, 
  remove
} from "./equipo.controller.js";
import { requireAuth, requireOwnerOrAdmin } from "../shared/middleware/auth.middleware.js";
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js";
import { idParamsSchema } from "../shared/schemas/common.schemas.js";
import { equipoCreateSchema, equipoUpdateSchema } from "../shared/schemas/equipo.schemas.js";


export const equipoRouter = Router()

// Usuarios logueados PUEDEN crear equipos
equipoRouter.post('/', requireAuth, validateBody(equipoCreateSchema), add);
equipoRouter.get('/', requireAuth, findAll);
equipoRouter.get('/:id', requireAuth, validateParams(idParamsSchema), findOne);
// Dueño del equipo O admin pueden actualizar equipos
equipoRouter.put('/:id', requireAuth, validateParams(idParamsSchema), requireOwnerOrAdmin, validateBody(equipoUpdateSchema), update);
equipoRouter.patch('/:id', requireAuth, validateParams(idParamsSchema), requireOwnerOrAdmin, validateBody(equipoUpdateSchema), update);
equipoRouter.delete('/:id', requireAuth, validateParams(idParamsSchema), requireOwnerOrAdmin, remove);