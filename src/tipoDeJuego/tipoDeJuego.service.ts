import { AppError } from '../shared/errors/AppError.js';
import { TipoDeJuegoRepository, type TipoDeJuegoInput } from './tipoDeJuego.repository.js';

export class TipoDeJuegoService {
    private readonly repository = new TipoDeJuegoRepository();

    findAll() {
        return this.repository.findAll();
    }

    async findOne(id: number) {
        const tipo = await this.repository.findById(id);
        if (!tipo) throw new AppError('Tipo de juego no encontrado', 404);
        return tipo;
    }

    create(input: TipoDeJuegoInput) {
        return this.repository.create(input);
    }

    async update(id: number, input: TipoDeJuegoInput) {
        const tipo = await this.repository.update(id, input);
        if (!tipo) throw new AppError('Tipo de juego no encontrado', 404);
        return tipo;
    }

    async delete(id: number) {
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Tipo de juego no encontrado', 404);
    }
}
