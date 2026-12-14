import { AppError } from '../shared/errors/AppError.js';
import { EquipoRepository, type EquipoInput } from './equipo.repository.js';

export class EquipoService {
    private readonly repository = new EquipoRepository();

    findAll() {
        return this.repository.findAll();
    }

    async findOne(id: number) {
        const equipo = await this.repository.findById(id);
        if (!equipo) throw new AppError('Equipo no encontrado', 404);
        return equipo;
    }

    async create(input: EquipoInput) {
        await this.assertUsuarioExiste(input.capitan!, 'No se encontró el capitán indicado');
        const jugadores = [...new Set(input.jugadores ?? [])];
        await this.assertUsuariosExisten(jugadores);
        return this.repository.create({ ...input, jugadores });
    }

    async update(id: number, input: EquipoInput) {
        await this.findOne(id);

        if (input.capitan !== undefined) {
            await this.assertUsuarioExiste(input.capitan, 'No se encontró el capitán indicado');
        }
        if (input.jugadores !== undefined) {
            const jugadores = [...new Set(input.jugadores)];
            await this.assertUsuariosExisten(jugadores);
            input = { ...input, jugadores };
        }

        const equipo = await this.repository.update(id, input);
        if (!equipo) throw new AppError('Equipo no encontrado', 404);
        return equipo;
    }

    async delete(id: number) {
        await this.findOne(id);
        const cantidadInscripciones = await this.repository.countInscripciones(id);
        if (cantidadInscripciones > 0) {
            throw new AppError('No se puede eliminar un equipo inscrito en torneo', 409);
        }
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Equipo no encontrado', 404);
    }

    private async assertUsuarioExiste(id: number, mensaje: string): Promise<void> {
        if (!await this.repository.findUsuarioById(id)) throw new AppError(mensaje, 400);
    }

    private async assertUsuariosExisten(ids: number[]): Promise<void> {
        const usuarios = await this.repository.findUsuariosByIds(ids);
        if (usuarios.length !== ids.length) {
            throw new AppError('Uno o más jugadores no existen', 400);
        }
    }
}
