import type { Request, Response } from 'express';
import { TorneoService } from './torneo.service.js';
import { AppError } from '../shared/errors/AppError.js';
import { respondError } from '../shared/errors/respondError.js';

const service = new TorneoService();

export async function findAll(_req: Request, res: Response) {
    try {
        const torneos = await service.findAll();
        res.status(200).json({ message: 'Torneos encontrados', data: torneos });
    } catch (error) {
        respondError(res, error);
    }
}

export async function findOne(req: Request, res: Response) {
    try {
        const torneo = await service.findOne(Number(req.params.id));
        res.status(200).json({ message: 'Torneo encontrado', data: torneo });
    } catch (error) {
        respondError(res, error);
    }
}

export async function add(req: Request, res: Response) {
    try {
        const creadorId = req.session?.usuario?.id;
        if (!creadorId) throw new AppError('Usuario no autenticado', 401);

        const resultado = await service.create(req.body, Number(creadorId));
        res.status(201).json({ message: 'Torneo e inscripción creados', data: resultado });
    } catch (error) {
        respondError(res, error, 400);
    }
}

export async function update(req: Request, res: Response) {
    try {
        const torneo = await service.update(Number(req.params.id), req.body);
        res.status(200).json({ message: 'Torneo actualizado', data: torneo });
    } catch (error) {
        respondError(res, error);
    }
}

export async function remove(req: Request, res: Response) {
    try {
        await service.delete(Number(req.params.id));
        res.status(200).json({ message: 'Torneo eliminado' });
    } catch (error) {
        respondError(res, error);
    }
}
