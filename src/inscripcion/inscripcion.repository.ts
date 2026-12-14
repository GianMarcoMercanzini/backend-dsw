import { orm } from '../shared/db/orm.js';
import { Inscripcion } from './inscripcion.entity.js';
import { InscripcionIndividual } from './inscripcionIndividual.entity.js';
import { InscripcionEquipo } from './inscripcionEquipo.entity.js';
import { Equipo } from '../equipo/equipo.entity.js';
import { Torneo } from '../torneo/torneo.entity.js';
import { Usuario } from '../usuario/usuario.entity.js';

export interface InscripcionInput {
    estado?: string;
    fechaApertura?: Date;
    fechaCierre?: Date;
    torneo?: number;
}

export class InscripcionRepository {
    async findTorneoForRegistration(torneoId: number) {
        return orm.em.fork().findOne(Torneo, { id: torneoId }, { populate: ['inscripcion', 'tipoDeTorneo'] });
    }

    findTorneoById(torneoId: number) {
        return orm.em.fork().findOne(Torneo, { id: torneoId });
    }

    async findUsuario(usuarioId: number) {
        return orm.em.fork().findOne(Usuario, { id: usuarioId });
    }

    async findEquipo(equipoId: number) {
        return orm.em.fork().findOne(Equipo, { id: equipoId }, { populate: ['capitan', 'jugadores'] });
    }

    async findInscripcionIndividual(usuarioId: number, inscripcionId: number) {
        return orm.em.fork().findOne(InscripcionIndividual, {
            usuario: usuarioId,
            inscripcion: inscripcionId,
        });
    }

    async createInscripcionIndividual(usuarioId: number, inscripcionId: number) {
        const em = orm.em.fork();
        const registro = em.create(InscripcionIndividual, {
            usuario: em.getReference(Usuario, usuarioId),
            inscripcion: em.getReference(Inscripcion, inscripcionId),
            fechaInscripcion: new Date(),
        });
        await em.persistAndFlush(registro);
        return registro;
    }

    async findInscripcionEquipo(equipoId: number, inscripcionId: number) {
        return orm.em.fork().findOne(InscripcionEquipo, {
            equipo: equipoId,
            inscripcion: inscripcionId,
        });
    }

    async countEquiposInscritos(inscripcionId: number) {
        return orm.em.fork().count(InscripcionEquipo, { inscripcion: inscripcionId });
    }

    async createInscripcionEquipo(equipoId: number, inscripcionId: number) {
        const em = orm.em.fork();
        const registro = em.create(InscripcionEquipo, {
            equipo: em.getReference(Equipo, equipoId),
            inscripcion: em.getReference(Inscripcion, inscripcionId),
            fechaInscripcion: new Date(),
        });
        await em.persistAndFlush(registro);
        return registro;
    }

    async findEquiposDelUsuario(usuarioId: number) {
        return orm.em.fork().find(Equipo, {
            $or: [{ capitan: usuarioId }, { jugadores: usuarioId }],
        }, { populate: ['capitan', 'jugadores'] });
    }

    async findInscripcionDeEquipos(equipoIds: number[], inscripcionId: number) {
        if (equipoIds.length === 0) return null;
        return orm.em.fork().findOne(InscripcionEquipo, {
            equipo: { $in: equipoIds },
            inscripcion: inscripcionId,
        });
    }

    async findAll() {
        return orm.em.fork().find(Inscripcion, {}, {
            populate: [
                'torneo',
                'inscripcionesIndividuales.usuario',
                'inscripcionesEquipos.equipo',
                'inscripcionesEquipos.inscripcion',
            ],
        });
    }

    async findById(id: number) {
        return orm.em.fork().findOne(Inscripcion, { id }, {
            populate: ['torneo', 'inscripcionesIndividuales', 'inscripcionesEquipos'],
        });
    }

    async create(input: InscripcionInput) {
        const em = orm.em.fork();
        const inscripcion = em.create(Inscripcion, {
            estado: input.estado!,
            fechaApertura: input.fechaApertura!,
            fechaCierre: input.fechaCierre!,
            torneo: em.getReference(Torneo, input.torneo!),
        });
        await em.persistAndFlush(inscripcion);
        return inscripcion;
    }

    async update(id: number, input: InscripcionInput) {
        const em = orm.em.fork();
        const inscripcion = await em.findOne(Inscripcion, { id });
        if (!inscripcion) return null;
        const { torneo: torneoId, ...campos } = input;
        Object.assign(inscripcion, campos);
        if (torneoId !== undefined) {
            inscripcion.torneo = em.getReference(Torneo, torneoId);
        }
        await em.flush();
        return inscripcion;
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const inscripcion = await em.findOne(Inscripcion, { id });
        if (!inscripcion) return false;
        await em.removeAndFlush(inscripcion);
        return true;
    }
}
