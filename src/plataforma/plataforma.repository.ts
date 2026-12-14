import { orm } from '../shared/db/orm.js';
import { Plataforma } from './plataforma.entity.js';

export interface PlataformaInput {
    nombre?: string;
    descripcion?: string;
}

export class PlataformaRepository {
    async findAll() {
        return orm.em.fork().find(Plataforma, {});
    }

    async findById(id: number) {
        return orm.em.fork().findOne(Plataforma, { id });
    }

    async create(input: PlataformaInput) {
        const em = orm.em.fork();
        const plataforma = em.create(Plataforma, { nombre: input.nombre!, descripcion: input.descripcion! });
        await em.persistAndFlush(plataforma);
        return plataforma;
    }

    async update(id: number, input: PlataformaInput) {
        const em = orm.em.fork();
        const plataforma = await em.findOne(Plataforma, { id });
        if (!plataforma) return null;
        if (input.nombre !== undefined) plataforma.nombre = input.nombre;
        if (input.descripcion !== undefined) plataforma.descripcion = input.descripcion;
        await em.flush();
        return plataforma;
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const plataforma = await em.findOne(Plataforma, { id });
        if (!plataforma) return false;
        await em.removeAndFlush(plataforma);
        return true;
    }
}
