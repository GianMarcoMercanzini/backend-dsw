import { Router } from "express";
import { 
  sanitizedTipoDeJuegoInput, 
  findAll, 
  findOne, 
  add, 
  update, 
  remove 
} from "./tipoDeJuego.controler.js";
import { requireAuth, requireAdmin } from "../shared/middleware/auth.middleware.js";
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js";
import { idParamsSchema } from "../shared/schemas/common.schemas.js";
import { tipoDeJuegoCreateSchema, tipoDeJuegoUpdateSchema } from "../shared/schemas/catalogo.schemas copy.js";

export const tipoDeJuegoRouter = Router()

// TODAS las rutas requieren ser administrador
tipoDeJuegoRouter.get('/', requireAuth, requireAdmin, findAll);
tipoDeJuegoRouter.get('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), findOne);
tipoDeJuegoRouter.post('/', requireAuth, requireAdmin, validateBody(tipoDeJuegoCreateSchema), add);
tipoDeJuegoRouter.put('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), validateBody(tipoDeJuegoUpdateSchema), update);
tipoDeJuegoRouter.delete('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), remove);
