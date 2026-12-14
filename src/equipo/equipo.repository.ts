import { orm } from '../shared/db/orm.js';
import { Equipo } from './equipo.entity.js';
import { Usuario } from '../usuario/usuario.entity.js';
import { InscripcionEquipo } from '../inscripcion/inscripcionEquipo.entity.js';

export interface EquipoInput {
    nombre?: string;
    descripcion?: string;
    capitan?: number;
    jugadores?: number[];
}

export class EquipoRepository {
    async findAll() {
        return orm.em.fork().find(Equipo, {}, { populate: ['capitan', 'jugadores'] });
    }

    async findById(id: number) {
        return orm.em.fork().findOne(Equipo, { id }, { populate: ['capitan', 'jugadores'] });
    }

    findUsuarioById(id: number) {
        return orm.em.fork().findOne(Usuario, { id });
    }

    findUsuariosByIds(ids: number[]) {
        if (ids.length === 0) return Promise.resolve([] as Usuario[]);
        return orm.em.fork().find(Usuario, { id: { $in: ids } });
    }

    countInscripciones(id: number) {
        return orm.em.fork().count(InscripcionEquipo, { equipo: id });
    }

    async create(input: EquipoInput) {
        const em = orm.em.fork();
        const equipo = em.create(Equipo, {
            nombre: input.nombre!,
            descripcion: input.descripcion,
            capitan: em.getReference(Usuario, input.capitan!),
        });

        const jugadores = (input.jugadores ?? []).map((id) => em.getReference(Usuario, id));
        if (jugadores.length) equipo.jugadores.add(jugadores as Usuario[]);

        await em.persistAndFlush(equipo);
        return em.findOneOrFail(Equipo, { id: equipo.id }, { populate: ['capitan', 'jugadores'] });
    }

    async update(id: number, input: EquipoInput) {
        const em = orm.em.fork();
        const equipo = await em.findOne(Equipo, { id }, { populate: ['capitan', 'jugadores'] });
        if (!equipo) return null;

        if (input.nombre !== undefined) equipo.nombre = input.nombre;
        if (input.descripcion !== undefined) equipo.descripcion = input.descripcion;

        if (input.capitan !== undefined) {
            equipo.capitan = em.getReference(Usuario, input.capitan);
        }

        if (input.jugadores !== undefined) {
            equipo.jugadores.removeAll();
            const jugadores = input.jugadores.map((jugadorId) => em.getReference(Usuario, jugadorId));
            if (jugadores.length) equipo.jugadores.add(jugadores);
        }

        await em.flush();
        return em.findOneOrFail(Equipo, { id }, { populate: ['capitan', 'jugadores'] });
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const equipo = await em.findOne(Equipo, { id });
        if (!equipo) return false;
        await em.removeAndFlush(equipo);
        return true;
    }
}
