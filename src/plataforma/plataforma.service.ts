import { AppError } from '../shared/errors/AppError.js';
import { PlataformaRepository, type PlataformaInput } from './plataforma.repository.js';

export class PlataformaService {
    private readonly repository = new PlataformaRepository();

    findAll() {
        return this.repository.findAll();
    }

    async findOne(id: number) {
        const plataforma = await this.repository.findById(id);
        if (!plataforma) throw new AppError('Plataforma no encontrada', 404);
        return plataforma;
    }

    create(input: PlataformaInput) {
        return this.repository.create(input);
    }

    async update(id: number, input: PlataformaInput) {
        const plataforma = await this.repository.update(id, input);
        if (!plataforma) throw new AppError('Plataforma no encontrada', 404);
        return plataforma;
    }

    async delete(id: number) {
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Plataforma no encontrada', 404);
    }
}
