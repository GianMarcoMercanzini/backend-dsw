import { AppError } from '../shared/errors/AppError.js';
import { TorneoRepository, type TorneoInput } from './torneo.repository.js';

export class TorneoService {
    private readonly repository = new TorneoRepository();

    calcularEstadoInscripcion(fechaInicioIns: Date, fechaFinIns: Date): string {
        const ahora = new Date();
        if (ahora < new Date(fechaInicioIns)) return 'Proximamente';
        if (ahora <= new Date(fechaFinIns)) return 'Abierta';
        return 'Cerrada';
    }

    async findAll() {
        const torneos = await this.repository.findAll();
        return torneos.map((torneo) => ({
            ...torneo,
            estadoInscripcion: this.calcularEstadoInscripcion(torneo.fechaInicioIns, torneo.fechaFinIns),
        }));
    }

    async findOne(id: number) {
        const torneo = await this.repository.findById(id);
        if (!torneo) throw new AppError('Torneo no encontrado', 404);
        return {
            ...torneo,
            estadoInscripcion: this.calcularEstadoInscripcion(torneo.fechaInicioIns, torneo.fechaFinIns),
        };
    }

    async create(input: TorneoInput, creadorId: number) {
        this.validateDates(input.fechaInicio!, input.fechaFin!, input.fechaInicioIns!, input.fechaFinIns!);
        await this.validateReferences(input, creadorId);
        return this.repository.createWithInscripcion(input, creadorId);
    }

    async update(id: number, input: TorneoInput) {
        const actual = await this.repository.findById(id);
        if (!actual) throw new AppError('Torneo no encontrado', 404);

        this.validateDates(
            input.fechaInicio ?? actual.fechaInicio,
            input.fechaFin ?? actual.fechaFin,
            input.fechaInicioIns ?? actual.fechaInicioIns,
            input.fechaFinIns ?? actual.fechaFinIns,
        );
        await this.validateReferences(input);
        const torneo = await this.repository.update(id, input);
        if (!torneo) throw new AppError('Torneo no encontrado', 404);
        return torneo;
    }

    async delete(id: number) {
        await this.findOne(id);
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Torneo no encontrado', 404);
    }


    private async validateReferences(input: TorneoInput, creadorId?: number): Promise<void> {
        if (input.tipoDeTorneo !== undefined && !await this.repository.findTipoDeTorneoById(input.tipoDeTorneo)) {
            throw new AppError('El tipo de torneo indicado no existe', 400);
        }
        if (input.juego !== undefined && !await this.repository.findJuegoById(input.juego)) {
            throw new AppError('El juego indicado no existe', 400);
        }
        if (input.plataforma !== undefined && !await this.repository.findPlataformaById(input.plataforma)) {
            throw new AppError('La plataforma indicada no existe', 400);
        }
        if (creadorId !== undefined && !await this.repository.findUsuarioById(creadorId)) {
            throw new AppError('El usuario creador indicado no existe', 400);
        }
    }

    private validateDates(fechaInicio: Date, fechaFin: Date, fechaInicioIns: Date, fechaFinIns: Date): void {
        if (fechaFin <= fechaInicio) {
            throw new AppError('La fecha de fin del torneo debe ser posterior a la fecha de inicio', 400);
        }
        if (fechaFinIns <= fechaInicioIns) {
            throw new AppError('La fecha de cierre de inscripción debe ser posterior a la fecha de apertura', 400);
        }
    }
}
