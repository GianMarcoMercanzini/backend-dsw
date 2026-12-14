import { orm } from '../shared/db/orm.js';
import { Juego } from './juego.entity.js';
import { Torneo } from '../torneo/torneo.entity.js';
import { TipoDeJuego } from '../tipoDeJuego/tipoDeJuego.entity.js';
import { Plataforma } from '../plataforma/plataforma.entity.js';

export interface JuegoInput {
    nombre?: string;
    descripcion?: string;
    tipoDeJuego?: number;
    plataformas?: number[];
}

export class JuegoRepository {
    async findAll() {
        const em = orm.em.fork();
        return em.find(Juego, {}, { populate: ['tipoDeJuego', 'plataformas'] });
    }

    async findById(id: number) {
        const em = orm.em.fork();
        return em.findOne(Juego, { id }, { populate: ['tipoDeJuego', 'plataformas'] });
    }

    async findByIdWithTorneos(id: number) {
        const em = orm.em.fork();
        return em.findOne(Juego, { id }, {
            populate: [
                'tipoDeJuego', 'plataformas', 'torneos', 'torneos.plataforma',
                'torneos.creador', 'torneos.tipoDeTorneo',
            ],
        });
    }

    findTipoDeJuegoById(id: number) {
        return orm.em.fork().findOne(TipoDeJuego, { id });
    }

    findPlataformasByIds(ids: number[]) {
        if (ids.length === 0) return Promise.resolve([] as Plataforma[]);
        return orm.em.fork().find(Plataforma, { id: { $in: ids } });
    }

    async findTorneosActivos(juegoId: number, fechaActual: Date) {
        const em = orm.em.fork();
        return em.find(Torneo, {
            juego: juegoId,
            estado: { $ne: 'finalizado' },
            fechaFin: { $gt: fechaActual },
        }, { populate: ['plataforma', 'creador', 'tipoDeTorneo', 'juego'] });
    }

    async findTorneosFinalizados(juegoId: number, fechaActual: Date) {
        const em = orm.em.fork();
        return em.find(Torneo, {
            juego: juegoId,
            $or: [{ estado: 'finalizado' }, { fechaFin: { $lte: fechaActual } }],
        }, { populate: ['plataforma', 'creador', 'tipoDeTorneo', 'juego'] });
    }

    async create(input: JuegoInput) {
        const em = orm.em.fork();
        const juego = em.create(Juego, {
            nombre: input.nombre!,
            descripcion: input.descripcion!,
            tipoDeJuego: em.getReference(TipoDeJuego, input.tipoDeJuego!),
            plataformas: (input.plataformas ?? []).map((id) => em.getReference(Plataforma, id)),
        });

        await em.persistAndFlush(juego);
        return em.findOneOrFail(Juego, { id: juego.id }, { populate: ['tipoDeJuego', 'plataformas'] });
    }

    async update(id: number, input: JuegoInput) {
        const em = orm.em.fork();
        const juego = await em.findOne(Juego, { id }, { populate: ['tipoDeJuego', 'plataformas'] });
        if (!juego) return null;

        if (input.nombre !== undefined) juego.nombre = input.nombre;
        if (input.descripcion !== undefined) juego.descripcion = input.descripcion;
        if (input.tipoDeJuego !== undefined) {
            juego.tipoDeJuego = em.getReference(TipoDeJuego, input.tipoDeJuego);
        }
        if (input.plataformas !== undefined) {
            juego.plataformas.removeAll();

            const plataformas = input.plataformas.map(id => em.getReference(Plataforma, id));
            juego.plataformas.add(plataformas)
        }

        await em.flush();
        return em.findOneOrFail(Juego, { id }, { populate: ['tipoDeJuego', 'plataformas'] });
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const juego = await em.findOne(Juego, { id });
        if (!juego) return false;
        await em.removeAndFlush(juego);
        return true;
    }

}
