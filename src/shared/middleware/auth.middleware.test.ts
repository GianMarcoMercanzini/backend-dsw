import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { SECRET_JWT_KEY } from '../../../config.js';
import { EquipoService } from '../../equipo/equipo.service.js';
import { respondError } from '../errors/respondError.js';

const isProduction = process.env.NODE_ENV === 'production';

// Extiende la interfaz Request de Express para incluir session
declare global {
    namespace Express {
        interface Request {
            session?: {
                usuario?: any;
            };
        }
    }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
    const token = req.cookies?.token_acceso;
    req.session = { usuario: null };

    if (!token) {
        return next(); // Continúa sin usuario autenticado
    }

    try {
        const data = jwt.verify(token, SECRET_JWT_KEY) as any;
        req.session.usuario = data; // { id, nombreUsuario, rol }
        next();
    } catch (error) {
        // Token inválido o expirado - limpiar cookie con las mismas opciones
        res.clearCookie('token_acceso', {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            path: '/',
        });
        next();
    }
}

// Middleware para rutas que requieren autenticación
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    if (!req.session?.usuario) {
        res.status(401).json({ message: 'Acceso no autorizado' });
        return;
    }
    next();
}

// Middleware para verificar si es admin
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.session?.usuario) {
        res.status(401).json({ message: 'Acceso no autorizado' });
        return;
    }

    // Verificar si el usuario es admin
    if (req.session.usuario.rol !== 'admin') {
        res.status(403).json({ message: 'Se requieren permisos de administrador' });
        return;
    }

    next();
}

// Middleware para rutas de usuario: permite continuar si es admin
// o si el :id de la ruta es el del propio usuario autenticado
export function requireSelfOrAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.session?.usuario) {
        res.status(401).json({ message: 'Acceso no autorizado' });
        return;
    }

    const { id: userId, rol } = req.session.usuario;
    const targetId = Number.parseInt(req.params.id, 10);

    if (rol === 'admin' || userId === targetId) {
        next();
        return;
    }

    res.status(403).json({ message: 'No tienes permisos para esta acción' });
}

export async function requireOwnerOrAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
    const usuarioSesion = req.session?.usuario;
    if (!usuarioSesion) {
        res.status(401).json({ message: 'Acceso no autorizado' });
        return;
    }

    if (usuarioSesion.rol === 'admin') {
        next();
        return;
    }

    try {
        const equipoService = new EquipoService();
        const equipo = await equipoService.findOne(Number(req.params.id));
        if (equipo.capitan.id === usuarioSesion.id) {
            next();
            return;
        }

        res.status(403).json({ message: 'No tienes permisos para esta acción' });
    } catch (error) {
        respondError(res, error);
    }
}
