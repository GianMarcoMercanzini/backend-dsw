import type { Request, Response } from 'express';
import { EquipoService } from './equipo.service.js';
import { respondError } from '../shared/errors/respondError.js';

const service = new EquipoService();

export async function findAll(_req: Request, res: Response) {
    try {
        const equipos = await service.findAll();
        res.status(200).json({ message: 'Se encontraron todos los equipos', data: equipos });
    } catch (error) {
        respondError(res, error);
    }
}

export async function findOne(req: Request, res: Response) {
    try {
        const equipo = await service.findOne(Number(req.params.id));
        res.status(200).json({ message: 'Se encontró el equipo', data: equipo });
    } catch (error) {
        respondError(res, error);
    }
}

export async function add(req: Request, res: Response) {
    try {
        const equipo = await service.create(req.body);
        res.status(201).json({ message: 'Equipo creado correctamente', data: equipo });
    } catch (error) {
        respondError(res, error);
    }
}

export async function update(req: Request, res: Response) {
    try {
        const equipo = await service.update(Number(req.params.id), req.body);
        res.status(200).json({ message: 'Equipo actualizado', data: equipo });
    } catch (error) {
        respondError(res, error);
    }
}

export async function remove(req: Request, res: Response) {
    try {
        await service.delete(Number(req.params.id));
        res.status(200).json({ message: 'Equipo eliminado' });
    } catch (error) {
        respondError(res, error);
    }
}
