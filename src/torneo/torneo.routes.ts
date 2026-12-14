import { Router } from "express";
import {
    findAll,
    findOne,
    add,
    update,
    remove,
} from "./torneo.controller.js";
import { requireAuth, requireAdmin, requireOwnerOrAdmin } from "../shared/middleware/auth.middleware.js";
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js";
import { idParamsSchema } from "../shared/schemas/common.schemas.js";
import { torneoCreateSchema, torneoUpdateSchema } from "../shared/schemas/torneo.schemas.js";

export const torneoRouter = Router()

// Rutas públicas (acceso sin autenticación)
torneoRouter.get('/', findAll);
torneoRouter.get('/:id', validateParams(idParamsSchema), findOne);

// Rutas de administración - solo admins
torneoRouter.post('/', requireAuth, requireAdmin, validateBody(torneoCreateSchema), add);
torneoRouter.put('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), validateBody(torneoUpdateSchema), update);
torneoRouter.patch('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), validateBody(torneoUpdateSchema), update);
torneoRouter.delete('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), remove);
