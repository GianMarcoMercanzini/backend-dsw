import { AppError } from '../shared/errors/AppError.js';
import { InscripcionRepository, type InscripcionInput } from './inscripcion.repository.js';

export interface UsuarioSesion {
    id: number;
    rol: string;
}

export class InscripcionService {
    private readonly repository = new InscripcionRepository();

    async inscribirUsuarioIndividual(torneoId: number, usuarioId: number) {
        const torneo = await this.repository.findTorneoForRegistration(torneoId);
        if (!torneo) throw new AppError('Torneo no encontrado', 404);

        if (!torneo.tipoDeTorneo.esIndividual) {
            throw new AppError('Este torneo no es individual', 400);
        }
        this.assertPeriodoInscripcion(torneo.fechaInicioIns, torneo.fechaFinIns);

        const usuario = await this.repository.findUsuario(usuarioId);
        if (!usuario) throw new AppError('Usuario no encontrado', 404);

        const existente = await this.repository.findInscripcionIndividual(usuarioId, torneo.inscripcion.id);
        if (existente) throw new AppError('Ya estás inscrito en este torneo', 409);

        return this.repository.createInscripcionIndividual(usuario.id, torneo.inscripcion.id);
    }

    async inscribirEquipo(torneoId: number, equipoId: number, usuarioSesion: UsuarioSesion) {
        const torneo = await this.repository.findTorneoForRegistration(torneoId);
        if (!torneo) throw new AppError('Torneo no encontrado', 404);

        if (torneo.tipoDeTorneo.esIndividual) {
            throw new AppError('Este torneo es individual, no por equipos', 400);
        }
        this.assertPeriodoInscripcion(torneo.fechaInicioIns, torneo.fechaFinIns);

        const equipo = await this.repository.findEquipo(equipoId);
        if (!equipo) throw new AppError('Equipo no encontrado', 404);

        if (usuarioSesion.rol !== 'admin' && equipo.capitan.id !== usuarioSesion.id) {
            throw new AppError('Solo el capitán puede inscribir al equipo', 403);
        }

        const existente = await this.repository.findInscripcionEquipo(equipoId, torneo.inscripcion.id);
        if (existente) throw new AppError('El equipo ya está inscrito en este torneo', 409);

        const cantidadJugadores = equipo.jugadores.length + 1;
        if (torneo.cantJugadoresEquipo != null && cantidadJugadores !== torneo.cantJugadoresEquipo) {
            throw new AppError(
                `El torneo requiere equipos de ${torneo.cantJugadoresEquipo} jugadores y el equipo tiene ${cantidadJugadores}`,
                400,
            );
        }

        if (torneo.cantEquipos != null) {
            const cantidadEquipos = await this.repository.countEquiposInscritos(torneo.inscripcion.id);
            if (cantidadEquipos >= torneo.cantEquipos) {
                throw new AppError('El torneo ya alcanzó la cantidad máxima de equipos', 400);
            }
        }

        return this.repository.createInscripcionEquipo(equipo.id, torneo.inscripcion.id);
    }

    obtenerEquiposDelUsuario(usuarioId: number) {
        return this.repository.findEquiposDelUsuario(usuarioId);
    }

    async verificarInscripcion(torneoId: number, usuarioId: number, usuarioSesion: UsuarioSesion) {
        if (usuarioSesion.rol !== 'admin' && usuarioSesion.id !== usuarioId) {
            throw new AppError('No tienes permisos para consultar la inscripción de otro usuario', 403);
        }

        const torneo = await this.repository.findTorneoForRegistration(torneoId);
        if (!torneo) throw new AppError('Torneo no encontrado', 404);

        if (torneo.tipoDeTorneo.esIndividual) {
            const inscripcion = await this.repository.findInscripcionIndividual(usuarioId, torneo.inscripcion.id);
            return { estaInscrito: Boolean(inscripcion) };
        }

        const equipos = await this.repository.findEquiposDelUsuario(usuarioId);
        const inscripcionEquipo = await this.repository.findInscripcionDeEquipos(
            equipos.map((equipo) => equipo.id),
            torneo.inscripcion.id,
        );
        return { estaInscrito: Boolean(inscripcionEquipo) };
    }

    findAll() {
        return this.repository.findAll();
    }

    async findOne(id: number) {
        const inscripcion = await this.repository.findById(id);
        if (!inscripcion) throw new AppError('Inscripción no encontrada', 404);
        return inscripcion;
    }

    async create(input: InscripcionInput) {
        this.assertDates(input.fechaApertura!, input.fechaCierre!);
        if (!await this.repository.findTorneoById(input.torneo!)) {
            throw new AppError('Torneo no encontrado', 404);
        }
        return this.repository.create(input);
    }

    async update(id: number, input: InscripcionInput) {
        const actual = await this.repository.findById(id);
        if (!actual) throw new AppError('Inscripción no encontrada', 404);
        this.assertDates(
            input.fechaApertura ?? actual.fechaApertura,
            input.fechaCierre ?? actual.fechaCierre,
        );
        if (input.torneo !== undefined && !await this.repository.findTorneoById(input.torneo)) {
            throw new AppError('Torneo no encontrado', 404);
        }
        const inscripcion = await this.repository.update(id, input);
        if (!inscripcion) throw new AppError('Inscripción no encontrada', 404);
        return inscripcion;
    }

    async delete(id: number): Promise<void> {
        await this.findOne(id);
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Inscripción no encontrada', 404);
    }

    private assertDates(fechaApertura: Date, fechaCierre: Date): void {
        if (fechaCierre <= fechaApertura) {
            throw new AppError('La fecha de cierre debe ser posterior a la fecha de apertura', 400);
        }
    }

    private assertPeriodoInscripcion(fechaInicio: Date, fechaFin: Date): void {
        const ahora = new Date();
        if (ahora < fechaInicio || ahora > fechaFin) {
            throw new AppError('Fuera del período de inscripción', 400);
        }
    }
}
