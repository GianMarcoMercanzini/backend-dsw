import { AppError } from '../shared/errors/AppError.js';
import { TipoDeTorneoRepository, type TipoDeTorneoInput } from './tipoDeTorneo.repository.js';

export class TipoDeTorneoService {
    private readonly repository = new TipoDeTorneoRepository();

    findAll() {
        return this.repository.findAll();
    }

    async findOne(id: number) {
        const tipo = await this.repository.findById(id);
        if (!tipo) throw new AppError('Tipo de torneo no encontrado', 404);
        return tipo;
    }

    create(input: TipoDeTorneoInput) {
        return this.repository.create(input);
    }

    async update(id: number, input: TipoDeTorneoInput) {
        const tipo = await this.repository.update(id, input);
        if (!tipo) throw new AppError('Tipo de torneo no encontrado', 404);
        return tipo;
    }

    async delete(id: number) {
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Tipo de torneo no encontrado', 404);
    }
}
