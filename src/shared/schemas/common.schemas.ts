import { z } from 'zod';

const parseNumericString = (value: unknown) => {
    if (typeof value === 'string' && value.trim() !== '') return Number(value);
    return value;
};

export const positiveIntegerSchema = z.preprocess(
    parseNumericString,
    z.number().int().positive('Debe ser un número entero positivo'),
);
export const positiveIdSchema = positiveIntegerSchema;
export const idParamsSchema = z.object({ id: positiveIdSchema });
export const juegoIdParamsSchema = z.object({ juegoId: positiveIdSchema });
export const verificarInscripcionParamsSchema = z.object({
    torneoId: positiveIdSchema,
    usuarioId: positiveIdSchema,
});

export const nonEmptyText = (label: string, max = 255) =>
    z.string().trim().min(1, `${label} es obligatorio`).max(max, `${label} no puede superar ${max} caracteres`);

export const optionalDescription = z.string().trim().max(2000, 'La descripción no puede superar 2000 caracteres').optional();
