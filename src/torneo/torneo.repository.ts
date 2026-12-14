import { orm } from '../shared/db/orm.js';
import { Torneo } from './torneo.entity.js';
import { Inscripcion } from '../inscripcion/inscripcion.entity.js';
import { TipoDeTorneo } from '../tipoDeTorneo/tipoDeTorneo.entity.js';
import { Juego } from '../juego/juego.entity.js';
import { Usuario } from '../usuario/usuario.entity.js';
import { Plataforma } from '../plataforma/plataforma.entity.js';

export interface TorneoInput {
    nombre?: string;
    descripcionReglas?: string;
    cantJugadoresEquipo?: number | null;
    cantEquipos?: number | null;
    cantJugadores?: number;
    fechaInicio?: Date;
    fechaFin?: Date;
    fechaInicioIns?: Date;
    fechaFinIns?: Date;
    region?: string;
    tipoDeTorneo?: number;
    juego?: number;
    plataforma?: number;
}

const torneoPopulate = ['tipoDeTorneo', 'juego', 'creador', 'plataforma', 'inscripcion'] as const;
const torneoDetallePopulate = [
    ...torneoPopulate,
    'inscripcion.inscripcionesIndividuales',
    'inscripcion.inscripcionesIndividuales.usuario',
    'inscripcion.inscripcionesEquipos',
    'inscripcion.inscripcionesEquipos.equipo',
    'inscripcion.inscripcionesEquipos.equipo.capitan',
    'inscripcion.inscripcionesEquipos.equipo.jugadores',
]as const;

export class TorneoRepository {
    async findAll() {
        return orm.em.fork().find(Torneo, {}, { populate: torneoPopulate });
    }

    async findById(id: number) {
        return orm.em.fork().findOne(Torneo, { id }, { populate: torneoDetallePopulate });
    }

    findTipoDeTorneoById(id: number) {
        return orm.em.fork().findOne(TipoDeTorneo, { id });
    }

    findJuegoById(id: number) {
        return orm.em.fork().findOne(Juego, { id });
    }

    findPlataformaById(id: number) {
        return orm.em.fork().findOne(Plataforma, { id });
    }

    findUsuarioById(id: number) {
        return orm.em.fork().findOne(Usuario, { id });
    }

    async createWithInscripcion(input: TorneoInput, usuarioCreadorId: number) {
        const em = orm.em.fork();
        return em.transactional(async (tx) => {
            const torneo = tx.create(Torneo, {
                nombre: input.nombre!,
                descripcionReglas: input.descripcionReglas!,
                cantJugadoresEquipo: input.cantJugadoresEquipo,
                cantEquipos: input.cantEquipos,
                cantJugadores: input.cantJugadores!,
                fechaInicio: input.fechaInicio!,
                fechaFin: input.fechaFin!,
                fechaInicioIns: input.fechaInicioIns!,
                fechaFinIns: input.fechaFinIns!,
                resultado: 'Pendiente',
                region: input.region!,
                estado: 'Pendiente',
                tipoDeTorneo: tx.getReference(TipoDeTorneo, input.tipoDeTorneo!),
                juego: tx.getReference(Juego, input.juego!),
                creador: tx.getReference(Usuario, usuarioCreadorId),
                plataforma: tx.getReference(Plataforma, input.plataforma!),
                inscripcion: null as any,
            });

            const inscripcion = tx.create(Inscripcion, {
                estado: 'abierta',
                fechaApertura: input.fechaInicioIns!,
                fechaCierre: input.fechaFinIns!,
                torneo,
            });
            torneo.inscripcion = inscripcion;

            await tx.persistAndFlush([torneo, inscripcion]);
            return { torneo, inscripcion };
        });
    }

    async update(id: number, input: TorneoInput) {
        const em = orm.em.fork();
        const torneo = await em.findOne(Torneo, { id });
        if (!torneo) return null;

        const { tipoDeTorneo: tipoId, juego: juegoId, plataforma: plataformaId, ...campos } = input;
        Object.assign(torneo, campos);

        if (tipoId !== undefined) {
            torneo.tipoDeTorneo = em.getReference(TipoDeTorneo, tipoId);
        }
        if (juegoId !== undefined) {
            torneo.juego = em.getReference(Juego, juegoId);
        }
        if (plataformaId !== undefined) {
            torneo.plataforma = em.getReference(Plataforma, plataformaId);
        }

        await em.flush();
        return em.findOneOrFail(Torneo, { id }, { populate: torneoPopulate });
    }

    async delete(id: number): Promise<boolean> {
        const em = orm.em.fork();
        const torneo = await em.findOne(Torneo, { id });
        if (!torneo) return false;
        await em.removeAndFlush(torneo);
        return true;
    }
}
