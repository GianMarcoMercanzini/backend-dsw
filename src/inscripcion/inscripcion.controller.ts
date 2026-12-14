import type { Request, Response } from 'express';
import { InscripcionService } from './inscripcion.service.js';
import { AppError } from '../shared/errors/AppError.js';
import { respondError } from '../shared/errors/respondError.js';

const service = new InscripcionService();

function usuarioAutenticado(req: Request) {
  const usuario = req.session?.usuario;
  if (!usuario?.id) throw new AppError('Usuario no autenticado', 401);
  return { id: Number(usuario.id), rol: String(usuario.rol ?? 'user') };
}

export async function inscribirUsuarioIndividual(req: Request, res: Response) {
  try {
    const usuario = usuarioAutenticado(req);
    const registro = await service.inscribirUsuarioIndividual(Number(req.body.torneoId), usuario.id);
    res.status(201).json({ message: 'Inscripción individual realizada con éxito', data: registro });
  } catch (error) {
    respondError(res, error);
  }
}

export async function inscribirEquipo(req: Request, res: Response) {
  try {
    const usuario = usuarioAutenticado(req);
    const registro = await service.inscribirEquipo(
      Number(req.body.torneoId),
      Number(req.body.equipoId),
      usuario,
    );
    res.status(201).json({ message: 'Equipo inscrito con éxito', data: registro });
  } catch (error) {
    respondError(res, error);
  }
}

export async function obtenerEquiposDelUsuarioAutenticado(req: Request, res: Response) {
  try {
    const usuario = usuarioAutenticado(req);
    const equipos = await service.obtenerEquiposDelUsuario(usuario.id);
    res.status(200).json({ message: 'Equipos del usuario', data: equipos });
  } catch (error) {
    respondError(res, error);
  }
}

export async function verificarInscripcion(req: Request, res: Response) {
  try {
    const usuario = usuarioAutenticado(req);
    const data = await service.verificarInscripcion(
      Number(req.params.torneoId),
      Number(req.params.usuarioId),
      usuario,
    );
    res.status(200).json({ message: 'Estado de inscripción', data });
  } catch (error) {
    respondError(res, error);
  }
}

export async function findAll(_req: Request, res: Response) {
  try {
    const inscripciones = await service.findAll();
    res.status(200).json({ message: 'Listado de Inscripciones (Admin)', data: inscripciones });
  } catch (error) {
    respondError(res, error);
  }
}

export async function findOne(req: Request, res: Response) {
  try {
    const inscripcion = await service.findOne(Number(req.params.id));
    res.status(200).json({ message: 'Inscripción encontrada', data: inscripcion });
  } catch (error) {
    respondError(res, error);
  }
}

export async function add(req: Request, res: Response) {
  try {
    const inscripcion = await service.create(req.body);
    res.status(201).json({ message: 'Inscripción creada', data: inscripcion });
  } catch (error) {
    respondError(res, error);
  }
}

export async function update(req: Request, res: Response) {
  try {
    const inscripcion = await service.update(Number(req.params.id), req.body);
    res.status(200).json({ message: 'Inscripción actualizada', data: inscripcion });
  } catch (error) {
    respondError(res, error);
  }
}

export async function remove(req: Request, res: Response) {
  try {
    await service.delete(Number(req.params.id));
    res.status(200).json({ message: 'Inscripción eliminada' });
  } catch (error) {
    respondError(res, error);
  }
}
