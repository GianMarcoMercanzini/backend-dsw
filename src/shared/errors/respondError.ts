import type { Response } from 'express';
import { AppError } from './AppError.js';

export function respondError(res: Response, error: unknown, fallbackStatus = 500): void {
    if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
    }

    const message = error instanceof Error ? error.message : 'Error interno del servidor';
    res.status(fallbackStatus).json({ message });
}
