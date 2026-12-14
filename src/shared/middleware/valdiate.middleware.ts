import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ZodType } from 'zod';

function sendValidationError(res: Response, error: { issues: Array<{ path: PropertyKey[]; message: string }> }): void {
    res.status(400).json({
        message: 'Errores de validación',
        errors: error.issues.map((issue) => ({
            campo: issue.path.join('.'),
            mensaje: issue.message,
        })),
    });
}

/** Valida y reemplaza req.body por los datos parseados/sanitizados por Zod. */
export function validateBody(schema: ZodType): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            sendValidationError(res, result.error);
            return;
        }

        req.body = result.data;
        next();
    };
}

/** Valida parámetros de ruta, por ejemplo :id, antes de ejecutar el controlador. */
export function validateParams(schema: ZodType): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.params);
        if (!result.success) {
            sendValidationError(res, result.error);
            return;
        }

        req.params = result.data as Request['params'];
        next();
    };
}
