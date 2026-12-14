import { Router } from "express";
import { 
  findAll, 
  findOne, 
  add, 
  update, 
  remove
} from "./equipo.controller.js";
import { requireAuth, requireAdmin, requireOwnerOrAdmin } from "../shared/middleware/auth.middleware.js";

export const equipoRouter = Router()

// Usuarios logueados PUEDEN crear equipos
equipoRouter.post('/', requireAuth, add)
equipoRouter.get('/', requireAuth, findAll)
equipoRouter.get('/:id', requireAuth, findOne)
// Dueño del equipo O admin pueden actualizar equipos
equipoRouter.put('/:id', requireAuth, requireOwnerOrAdmin, update)
equipoRouter.patch('/:id', requireAuth, requireOwnerOrAdmin, update)
equipoRouter.delete('/:id', requireAuth, requireOwnerOrAdmin, remove)