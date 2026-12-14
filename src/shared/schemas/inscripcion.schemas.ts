import { z } from 'zod';
import { nonEmptyText, positiveIdSchema } from './common.schemas.js';

const fecha = z.preprocess(
    (value) => value instanceof Date ? value : typeof value === 'string' && value.trim() !== '' ? new Date(value) : value,
    z.date({ error: 'Debe ser una fecha válida' }),
);

export const inscribirIndividualSchema = z.object({
    torneoId: positiveIdSchema,
});
export const inscribirEquipoSchema = z.object({
    torneoId: positiveIdSchema,
    equipoId: positiveIdSchema,
});

export const inscripcionCreateSchema = z.object({
    estado: nonEmptyText('El estado', 40),
    fechaApertura: fecha,
    fechaCierre: fecha,
    torneo: positiveIdSchema,
});
export const inscripcionUpdateSchema = z.object({
    estado: nonEmptyText('El estado', 40).optional(),
    fechaApertura: fecha.optional(),
    fechaCierre: fecha.optional(),
    torneo: positiveIdSchema.optional(),
}).refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');
