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
  deleteUsuarioAdmin 
} from "./usuario.controller.js"; 
import { requireAuth, requireAdmin, requireSelfOrAdmin } from "../shared/middleware/auth.middleware.js";

export const usuarioRouter = Router();

// Rutas públicas
usuarioRouter.post('/login', login);
usuarioRouter.post('/register', register);
usuarioRouter.post('/logout', logout);

// Rutas protegidas para usuarios autenticados
usuarioRouter.get('/ruta/protegida', requireAuth, protegida);
usuarioRouter.get('/sin-equipo', requireAuth, getUsuariosSinEquipo);

// Rutas de perfil (usuario autenticado puede editar su propio perfil)
usuarioRouter.put('/:id', requireAuth,requireSelfOrAdmin, update);
usuarioRouter.patch('/:id', requireAuth,requireSelfOrAdmin, update);

// Rutas de administración (SOLO ADMINS)
usuarioRouter.get('/', requireAuth, requireAdmin, findAll);
usuarioRouter.get('/:id', requireAuth, requireSelfOrAdmin, findOne);
usuarioRouter.delete('/:id', requireAuth, requireAdmin, remove);
usuarioRouter.get('/admin/listado', requireAuth, requireAdmin, getUsuariosAdmin);
usuarioRouter.delete('/admin/:id', requireAuth, requireAdmin, deleteUsuarioAdmin);
