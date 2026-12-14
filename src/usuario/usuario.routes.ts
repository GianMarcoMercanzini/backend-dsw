import { Router } from "express"; 
import { 
  findAll, 
  findOne, 
  update, 
  remove, 
  login, 
  logout, 
  register, 
  protegida,
  getUsuariosSinEquipo,
  getUsuariosAdmin,
  deleteUsuarioAdmin,
    validateUsuarioCreate,
  validateUsuarioUpdate
} from "./usuario.controller.js"; 
import { requireAuth, requireAdmin, requireSelfOrAdmin } from "../shared/middleware/auth.middleware.js";
import { validateBody, validateParams } from "../shared/middleware/valdiate.middleware.js";
import { idParamsSchema } from "../shared/schemas/common.schemas.js";
import { loginSchema } from "../shared/schemas/usuario.schemas.js";

export const usuarioRouter = Router();

// Rutas públicas
usuarioRouter.post('/login', validateBody(loginSchema), login);
usuarioRouter.post('/register', validateUsuarioCreate, register);
usuarioRouter.post('/logout', logout);

// Rutas protegidas para usuarios autenticados
usuarioRouter.get('/ruta/protegida', requireAuth, protegida);
usuarioRouter.get('/sin-equipo', requireAuth, getUsuariosSinEquipo);

// Rutas de perfil (usuario autenticado puede editar su propio perfil)
usuarioRouter.put('/:id', requireAuth, validateParams(idParamsSchema), requireSelfOrAdmin, validateUsuarioUpdate, update);
usuarioRouter.patch('/:id', requireAuth, validateParams(idParamsSchema), requireSelfOrAdmin, validateUsuarioUpdate, update);

// Rutas de administración (SOLO ADMINS)
usuarioRouter.get('/', requireAuth, requireAdmin, findAll);
usuarioRouter.get('/:id', requireAuth, validateParams(idParamsSchema), requireSelfOrAdmin, findOne);
usuarioRouter.delete('/:id', requireAuth, validateParams(idParamsSchema), requireAdmin, remove);
usuarioRouter.get('/admin/listado', requireAuth, requireAdmin, getUsuariosAdmin);
usuarioRouter.delete('/admin/:id', requireAuth, validateParams(idParamsSchema), requireAdmin, deleteUsuarioAdmin);
