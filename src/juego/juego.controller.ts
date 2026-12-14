import type { Request, Response } from 'express';
import { JuegoService } from './juego.service.js';
import { respondError } from '../shared/errors/respondError.js';

const service = new JuegoService();

export async function findAll(_req: Request, res: Response) {
  try {
    const juegos = await service.findAll();
    res.status(200).json({ message: 'Listado de Juegos', data: juegos });
  } catch (error) {
    respondError(res, error);
  }
}

export async function findOne(req: Request, res: Response) {
  try {
    const juego = await service.findOne(Number(req.params.id));
    res.status(200).json({ message: 'Juego encontrado', data: juego });
  } catch (error) {
    respondError(res, error);
  }
}

export async function obtenerJuegoConTorneos(req: Request, res: Response) {
  try {
    const data = await service.findWithTorneos(Number(req.params.id));
    res.status(200).json({ message: 'Juego con torneos encontrado', data });
  } catch (error) {
    respondError(res, error);
  }
}

export async function obtenerTorneosActivosPorJuego(req: Request, res: Response) {
  try {
    const torneos = await service.findTorneosActivos(Number(req.params.juegoId));
    res.status(200).json({ message: 'Torneos activos del juego', data: torneos });
  } catch (error) {
    respondError(res, error);
  }
}

export async function obtenerTorneosFinalizadosPorJuego(req: Request, res: Response) {
  try {
    const torneos = await service.findTorneosFinalizados(Number(req.params.juegoId));
    res.status(200).json({ message: 'Torneos finalizados del juego', data: torneos });
  } catch (error) {
    respondError(res, error);
  }
}

export async function add(req: Request, res: Response) {
  try {
    const juego = await service.create(req.body);
    res.status(201).json({ message: 'Juego agregado', data: juego });
  } catch (error) {
    respondError(res, error);
  }
}

export async function update(req: Request, res: Response) {
  try {
    const juego = await service.update(Number(req.params.id), req.body);
    res.status(200).json({ message: 'Juego actualizado', data: juego });
  } catch (error) {
    respondError(res, error);
  }
}

export async function remove(req: Request, res: Response) {
  try {
    await service.delete(Number(req.params.id));
    res.status(200).json({ message: 'Juego borrado' });
  } catch (error) {
    respondError(res, error);
  }
}
