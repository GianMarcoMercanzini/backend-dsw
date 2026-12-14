import { z } from 'zod';
import { nonEmptyText, positiveIdSchema, positiveIntegerSchema } from './common.schemas.js';

const fecha = z.preprocess(
    (value) => value instanceof Date ? value : typeof value === 'string' && value.trim() !== '' ? new Date(value) : value,
    z.date({ error: 'Debe ser una fecha válida' }),
);
const cantidadPositiva = positiveIntegerSchema;
const cantidadOpcional = z.preprocess(
    (value) => value === null || value === undefined ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : value,
    z.number().int().positive('Debe ser un número entero positivo').nullable(),
).optional();

const camposTorneo = {
    nombre: nonEmptyText('El nombre del torneo', 120),
    descripcionReglas: nonEmptyText('La descripción/reglas', 5000),
    cantJugadoresEquipo: cantidadOpcional,
    cantEquipos: cantidadOpcional,
    cantJugadores: cantidadPositiva,
    fechaInicio: fecha,
    fechaFin: fecha,
    fechaInicioIns: fecha,
    fechaFinIns: fecha,
    region: nonEmptyText('La región', 100),
    tipoDeTorneo: positiveIdSchema,
    juego: positiveIdSchema,
    plataforma: positiveIdSchema,
};

export const torneoCreateSchema = z.object(camposTorneo).superRefine((data, context) => {
    if (data.fechaFin <= data.fechaInicio) {
        context.addIssue({ code: 'custom', path: ['fechaFin'], message: 'La fecha de fin debe ser posterior al inicio' });
    }
    if (data.fechaFinIns <= data.fechaInicioIns) {
        context.addIssue({ code: 'custom', path: ['fechaFinIns'], message: 'El cierre de inscripción debe ser posterior a la apertura' });
    }
});

export const torneoUpdateSchema = z.object({
    nombre: camposTorneo.nombre.optional(),
    descripcionReglas: camposTorneo.descripcionReglas.optional(),
    cantJugadoresEquipo: camposTorneo.cantJugadoresEquipo,
    cantEquipos: camposTorneo.cantEquipos,
    cantJugadores: camposTorneo.cantJugadores.optional(),
    fechaInicio: fecha.optional(),
    fechaFin: fecha.optional(),
    fechaInicioIns: fecha.optional(),
    fechaFinIns: fecha.optional(),
    region: camposTorneo.region.optional(),
    tipoDeTorneo: positiveIdSchema.optional(),
    juego: positiveIdSchema.optional(),
    plataforma: positiveIdSchema.optional(),
}).refine((data) => Object.keys(data).length > 0, 'Debe enviar al menos un campo para actualizar');
