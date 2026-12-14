import { Router } from "express";
import { 
  findAll, 
  add, 
  findOne, 
  update, 
  remove
} from "./plataforma.controller.js";
import { requireAuth, requireAdmin } from "../shared/middleware/auth.middleware.js";
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js";
import { idParamsSchema } from "../shared/schemas/common.schemas.js";
import { plataformaCreateSchema, plataformaUpdateSchema } from "../shared/schemas/catalogo.schemas copy.js";

export const plataformaRouter = Router()

// TODAS las rutas requieren ser administrador
plataformaRouter.get('/', requireAuth, requireAdmin, findAll);
plataformaRouter.get('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), findOne);
plataformaRouter.post('/', requireAuth, requireAdmin, validateBody(plataformaCreateSchema), add);
plataformaRouter.put('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), validateBody(plataformaUpdateSchema), update);
plataformaRouter.delete('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), remove);
