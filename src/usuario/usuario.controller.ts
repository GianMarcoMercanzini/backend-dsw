import type { Request, Response } from 'express';
import { UsuarioService } from './usuario.service.js';
import jwt from 'jsonwebtoken';
import { SECRET_JWT_KEY } from '../../config.js';
import { respondError } from '../shared/errors/respondError.js';
import { validateBody } from '../shared/middleware/valdiate.middleware.js';
import { usuarioCreateSchema, usuarioUpdateSchema } from '../shared/schemas/usuario.schemas.js';

const isProduction = process.env.NODE_ENV === 'production';

export const validateUsuarioCreate = validateBody(usuarioCreateSchema);
export const validateUsuarioUpdate = validateBody(usuarioUpdateSchema);


// Autenticación
export const register = async (req: Request, res: Response) => {
  try {
    // Para creación, esperamos todos los campos
    const userData = req.body;
    const usuario = await UsuarioService.createUser(userData);

    res.status(201).json({
      message: 'Usuario creado exitosamente',
      data: usuario,
    });
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { identifier, contrasenia } = req.body; // Recibir email/nombreUsuario y contraseña

    const usuario = await UsuarioService.login(identifier, contrasenia);
    const token = jwt.sign(
      { id: usuario.id, nombreUsuario: usuario.nombreUsuario, rol: usuario.rol },
      SECRET_JWT_KEY,
      {
        expiresIn: '1h',
      }
    );

    // NO SE ALMACENA EN EL LOCALSTORAGE NI EN SESSIONSTORAGE, SE ALMACENA EN COOKIES
    res
      .cookie('token_acceso', token, {
        httpOnly: true, // La cookie solo se puede acceder en el servidor, no desde javascript
        secure: isProduction, // En producción (HTTPS) es true para permitir SameSite=None
        sameSite: isProduction ? 'none' : 'lax', // Permite envío cross-site entre Vercel y Render
        path: '/',
        maxAge: 1000 * 60 * 60, // 1 hora
      })
      .status(200)
      .json({
        message: 'Login exitoso',
        data: {
          id: usuario.id,
          nombre: usuario.nombre,
          email: usuario.email,
          nombreUsuario: usuario.nombreUsuario,
          rol: usuario.rol,
          // No devolver la contraseña
        },
      });
  } catch (error) {
    res.status(401).json({
      message: error instanceof Error ? error.message : 'Error en el login',
    });
  }
};

export const protegida = async (req: Request, res: Response): Promise<void> => {
  const sesion = req.session?.usuario;

  if (!sesion) {
    res.status(401).json({ message: 'No autorizado' });
    return; // solo cortar la ejecución
  }

  try {
    // Se leen los datos actuales de la base (el token solo trae id, nombreUsuario y rol,
    // y puede estar desactualizado si el usuario editó su perfil)
    const usuario = await UsuarioService.findOne(sesion.id);

    if (!usuario) {
      // El token es válido pero el usuario ya no existe
      res.status(401).json({ message: 'No autorizado' });
      return;
    }

    const { id, nombre, apellido, email, nombreUsuario, pais, rol } = usuario;
    res.status(200).json({
      message: 'Acceso autorizado',
      data: { id, nombre, apellido, email, nombreUsuario, pais, rol },
    });
  } catch (error) {
    console.error('Error en protegida:', error);
    res.status(500).json({ message: 'Error al verificar la sesión' });
  }
};

export const logout = async (req: Request, res: Response) => {
  res
    .clearCookie('token_acceso', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      path: '/',
    })
    .status(200)
    .json({ message: 'Sesión cerrada con éxito' });
};

export const getUsuariosSinEquipo = async (req: Request, res: Response) => {
  try {
    const usuarios = await UsuarioService.obtenerUsuariosSinEquipo();
    res.status(200).json({ data: usuarios });
  } catch (error) {
    console.error('Error obteniendo usuarios sin equipo:', error);
    res.status(500).json({ message: 'Error obteniendo usuarios sin equipo' });
  }
};

// Lista detallada de usuarios (solo admin)
export async function getUsuariosAdmin(_req: Request, res: Response) {
  try {
    const usuarios = await UsuarioService.getUsuariosAdmin();

    res.status(200).json({
      message: 'Listado de usuarios (admin)',
      data: usuarios,
    });
  } catch (error: any) {
    console.error('Error en getUsuariosAdmin:', error);
    res.status(500).json({ message: error.message });
  }
}

// Eliminar usuario (solo admin)
export async function deleteUsuarioAdmin(req: Request, res: Response) {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ message: 'ID de usuario inválido' });
      return;
    }

    const result = await UsuarioService.deleteUser(id);

    res.status(200).json(result);
  } catch (error) {
    respondError(res, error, 400);
  }
}

export const findAll = async (req: Request, res: Response) => {
  try {
    const usuarios = await UsuarioService.findAll();
    res.status(200).json({
      message: 'Listado de usuarios obtenido exitosamente',
      data: usuarios,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const findOne = async (req: Request, res: Response) => {
  try {
    const id = Number.parseInt(req.params.id);
    const usuario = await UsuarioService.findOne(id);

    if (!usuario) {
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    res.status(200).json({
      message: 'Usuario encontrado exitosamente',
      data: usuario,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const id = Number.parseInt(req.params.id);

    await UsuarioService.deleteUser(id);

    res.status(200).json({
      message: 'Usuario eliminado exitosamente',
    });
  } catch (error) {
    respondError(res, error);
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const usuarioSesion = req.session?.usuario;
    if (!usuarioSesion) {
      res.status(401).json({ message: 'Usuario no autenticado' });
      return;
    }

    const usuario = await UsuarioService.updateUser(id, req.body, {
      actorId: Number(usuarioSesion.id),
      actorRol: String(usuarioSesion.rol ?? 'user'),
    });

    res.status(200).json({
      message: 'Perfil actualizado exitosamente',
      data: usuario,
    });
  } catch (error) {
    respondError(res, error, 400);
  }
};