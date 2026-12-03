import { Router } from "express";
import { 
  sanitizedJuegoInput, 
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

export const juegoRouter = Router()

//cualquier usuario autenticado puede consultar juegos y sus torneos.
juegoRouter.get("/", requireAuth, findAll);
juegoRouter.get("/:id", requireAuth, findOne);
juegoRouter.get("/:id/torneos", requireAuth, obtenerJuegoConTorneos);
juegoRouter.get("/:juegoId/torneos/activos", requireAuth, obtenerTorneosActivosPorJuego);
juegoRouter.get("/:juegoId/torneos/finalizados", requireAuth, obtenerTorneosFinalizadosPorJuego);

//solamente administradores pueden crear, modificar o eliminar juegos.
juegoRouter.post("/", requireAuth, requireAdmin, sanitizedJuegoInput, add);
juegoRouter.put("/:id", requireAuth, requireAdmin, sanitizedJuegoInput, update);
juegoRouter.delete("/:id", requireAuth, requireAdmin, remove);