import { Router } from "express"
import { 
  findAll, 
  findOne, 
  add, 
  update, 
  remove, 
  sanitizedTipoDeTorneoInput 
} from "./tipoDeTorneo.controler.js"
import { requireAuth, requireAdmin } from "../shared/middleware/auth.middleware.js"
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js"
import { idParamsSchema } from "../shared/schemas/common.schemas.js"
import { tipoDeTorneoCreateSchema, tipoDeTorneoUpdateSchema } from "../shared/schemas/catalogo.schemas copy.js"

export const tipoDeTorneoRouter = Router()

// TODAS las rutas requieren ser administrador
tipoDeTorneoRouter.get('/', requireAuth, requireAdmin, findAll);
tipoDeTorneoRouter.get('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), findOne);
tipoDeTorneoRouter.post('/', requireAuth, requireAdmin, validateBody(tipoDeTorneoCreateSchema), add);
tipoDeTorneoRouter.put('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), validateBody(tipoDeTorneoUpdateSchema), update);
tipoDeTorneoRouter.delete('/:id', requireAuth, requireAdmin, validateParams(idParamsSchema), remove);
