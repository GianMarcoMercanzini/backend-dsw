import { z } from 'zod';
import { nonEmptyText } from './common.schemas.js';

export const plataformaCreateSchema = z.object({
    nombre: nonEmptyText('El nombre de la plataforma', 100),
    descripcion: nonEmptyText('La descripción de la plataforma', 1000),
});
export const plataformaUpdateSchema = plataformaCreateSchema.partial()
    .refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');

export const tipoDeJuegoCreateSchema = z.object({
    nombre: nonEmptyText('El nombre del tipo de juego', 100),
    descripcion: nonEmptyText('La descripción del tipo de juego', 1000),
});
export const tipoDeJuegoUpdateSchema = tipoDeJuegoCreateSchema.partial()
    .refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');

export const tipoDeTorneoCreateSchema = z.object({
    nombre: nonEmptyText('El nombre del tipo de torneo', 100),
    descripcion: nonEmptyText('La descripción del tipo de torneo', 1000),
    esIndividual: z.boolean({
        error: (issue) => issue.input === undefined
            ? 'Debe indicar si el torneo es individual'
            : 'El valor de esIndividual debe ser booleano',
    }),
});
export const tipoDeTorneoUpdateSchema = tipoDeTorneoCreateSchema.partial()
    .refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');
