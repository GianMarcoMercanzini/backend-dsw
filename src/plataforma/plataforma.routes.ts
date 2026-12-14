import { Router } from "express";
import { 
  findAll, 
  add, 
  findOne, 
  update, 
  remove
} from "./plataforma.controller.js";
import { requireAuth, requireAdmin } from "../shared/middleware/auth.middleware.js";

export const plataformaRouter = Router()

// TODAS las rutas requieren ser administrador
plataformaRouter.get("/", requireAuth, requireAdmin, findAll)
plataformaRouter.post("/", requireAuth, requireAdmin, add)
plataformaRouter.get("/:id", requireAuth, requireAdmin, findOne)
plataformaRouter.put("/:id", requireAuth, requireAdmin, update)
plataformaRouter.delete("/:id", requireAuth, requireAdmin, remove)
