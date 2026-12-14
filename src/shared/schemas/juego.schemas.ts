import { z } from 'zod';
import { nonEmptyText, positiveIdSchema } from './common.schemas.js';

const plataformas = z.array(positiveIdSchema).min(1, 'Debe seleccionar al menos una plataforma').max(30, 'No se pueden enviar más de 30 plataformas');

const camposJuego = {
    nombre: nonEmptyText('El nombre del juego', 100),
    descripcion: nonEmptyText('La descripción del juego', 2000),
    tipoDeJuego: positiveIdSchema,
    plataformas: z.array(positiveIdSchema).max(30, 'No se pueden enviar más de 30 plataformas').optional(),
};

export const juegoCreateSchema = z.object({ ...camposJuego, plataformas });
export const juegoUpdateSchema = z.object({
    nombre: camposJuego.nombre.optional(),
    descripcion: camposJuego.descripcion.optional(),
    tipoDeJuego: camposJuego.tipoDeJuego.optional(),
    plataformas: camposJuego.plataformas,
}).refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');
