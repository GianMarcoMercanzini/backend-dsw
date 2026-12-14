import { orm } from '../shared/db/orm.js';
import { TipoDeJuego } from './tipoDeJuego.entity.js';

export interface TipoDeJuegoInput {
    nombre?: string;
    descripcion?: string;
}

export class TipoDeJuegoRepository {
    async findAll() {
        return orm.em.fork().find(TipoDeJuego, {});
    }

    async findById(id: number) {
        return orm.em.fork().findOne(TipoDeJuego, { id });
    }

    async create(input: TipoDeJuegoInput) {
        const em = orm.em.fork();
        const tipo = em.create(TipoDeJuego, { nombre: input.nombre!, descripcion: input.descripcion! });
        await em.persistAndFlush(tipo);
        return tipo;
    }

    async update(id: number, input: TipoDeJuegoInput) {
        const em = orm.em.fork();
        const tipo = await em.findOne(TipoDeJuego, { id });
        if (!tipo) return null;
        if (input.nombre !== undefined) tipo.nombre = input.nombre;
        if (input.descripcion !== undefined) tipo.descripcion = input.descripcion;
        await em.flush();
        return tipo;
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const tipo = await em.findOne(TipoDeJuego, { id });
        if (!tipo) return false;
        await em.removeAndFlush(tipo);
        return true;
    }
}
