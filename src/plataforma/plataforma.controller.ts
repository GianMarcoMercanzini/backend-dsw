import type { Request, Response } from 'express';
import { PlataformaService } from './plataforma.service.js';
import { respondError } from '../shared/errors/respondError.js';

const service = new PlataformaService();

export async function findAll(_req: Request, res: Response) {
  try {
    const plataformas = await service.findAll();
    res.status(200).json({ message: 'Lista de plataformas', data: plataformas });
  } catch (error) {
    respondError(res, error);
  }
}

export async function findOne(req: Request, res: Response) {
  try {
    const plataforma = await service.findOne(Number(req.params.id));
    res.status(200).json({ message: 'Plataforma encontrada', data: plataforma });
  } catch (error) {
    respondError(res, error);
  }
}

export async function add(req: Request, res: Response) {
  try {
    const plataforma = await service.create(req.body);
    res.status(201).json({ message: 'Plataforma creada', data: plataforma });
  } catch (error) {
    respondError(res, error);
  }
}

export async function update(req: Request, res: Response) {
  try {
    const plataforma = await service.update(Number(req.params.id), req.body);
    res.status(200).json({ message: 'Plataforma actualizada', data: plataforma });
  } catch (error) {
    respondError(res, error);
  }
}

export async function remove(req: Request, res: Response) {
  try {
    await service.delete(Number(req.params.id));
    res.status(200).json({ message: 'Plataforma eliminada' });
  } catch (error) {
    respondError(res, error);
  }
}
