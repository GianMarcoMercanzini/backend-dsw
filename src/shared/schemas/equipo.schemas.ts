import { z } from 'zod';
import { nonEmptyText, positiveIdSchema, optionalDescription } from './common.schemas.js';

const camposEquipo = {
    nombre: nonEmptyText('El nombre del equipo', 80),
    descripcion: optionalDescription,
    capitan: positiveIdSchema,
    jugadores: z.array(positiveIdSchema).max(100, 'No se pueden enviar más de 100 jugadores').optional(),
};

export const equipoCreateSchema = z.object(camposEquipo);
export const equipoUpdateSchema = z.object({
    nombre: camposEquipo.nombre.optional(),
    descripcion: camposEquipo.descripcion,
    capitan: camposEquipo.capitan.optional(),
    jugadores: camposEquipo.jugadores,
}).refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');
