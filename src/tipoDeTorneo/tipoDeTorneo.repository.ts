import { orm } from '../shared/db/orm.js';
import { TipoDeTorneo } from './tipoDeTorneo.entity.js';

export interface TipoDeTorneoInput {
    nombre?: string;
    descripcion?: string;
    esIndividual?: boolean;
}

export class TipoDeTorneoRepository {
    async findAll() {
        return orm.em.fork().find(TipoDeTorneo, {});
    }

    async findById(id: number) {
        return orm.em.fork().findOne(TipoDeTorneo, { id });
    }

    async create(input: TipoDeTorneoInput) {
        const em = orm.em.fork();
        const tipo = em.create(TipoDeTorneo, {
            nombre: input.nombre!,
            descripcion: input.descripcion!,
            esIndividual: input.esIndividual!,
        });
        await em.persistAndFlush(tipo);
        return tipo;
    }

    async update(id: number, input: TipoDeTorneoInput) {
        const em = orm.em.fork();
        const tipo = await em.findOne(TipoDeTorneo, { id });
        if (!tipo) return null;
        if (input.nombre !== undefined) tipo.nombre = input.nombre;
        if (input.descripcion !== undefined) tipo.descripcion = input.descripcion;
        if (input.esIndividual !== undefined) tipo.esIndividual = input.esIndividual;
        await em.flush();
        return tipo;
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const tipo = await em.findOne(TipoDeTorneo, { id });
        if (!tipo) return false;
        await em.removeAndFlush(tipo);
        return true;
    }
}
