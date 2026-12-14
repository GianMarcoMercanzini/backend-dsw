import { AppError } from '../shared/errors/AppError.js';
import { JuegoRepository, type JuegoInput } from './juego.repository.js';

export class JuegoService {
    private readonly repository = new JuegoRepository();

    findAll() {
        return this.repository.findAll();
    }

    async findOne(id: number) {
        const juego = await this.repository.findById(id);
        if (!juego) throw new AppError('Juego no encontrado', 404);
        return juego;
    }

    async findWithTorneos(id: number) {
        const juego = await this.repository.findByIdWithTorneos(id);
        if (!juego) throw new AppError('Juego no encontrado', 404);

        const ahora = new Date();
        const torneos = juego.torneos.getItems();
        return {
            juego,
            torneosActivos: torneos.filter((torneo) =>
                torneo.estado !== 'finalizado' && new Date(torneo.fechaFin) > ahora,
            ),
            torneosFinalizados: torneos.filter((torneo) =>
                torneo.estado === 'finalizado' || new Date(torneo.fechaFin) <= ahora,
            ),
        };
    }

    findTorneosActivos(juegoId: number) {
        return this.repository.findTorneosActivos(juegoId, new Date());
    }

    findTorneosFinalizados(juegoId: number) {
        return this.repository.findTorneosFinalizados(juegoId, new Date());
    }

    async create(input: JuegoInput) {
        await this.assertTipoDeJuegoExiste(input.tipoDeJuego!);
        const plataformas = await this.validatePlataformas(input.plataformas ?? []);
        return this.repository.create({ ...input, plataformas });
    }

    async update(id: number, input: JuegoInput) {
        await this.findOne(id);
        if (input.tipoDeJuego !== undefined) await this.assertTipoDeJuegoExiste(input.tipoDeJuego);
        if (input.plataformas !== undefined) {
            input = { ...input, plataformas: await this.validatePlataformas(input.plataformas) };
        }
        const juego = await this.repository.update(id, input);
        if (!juego) throw new AppError('Juego no encontrado', 404);
        return juego;
    }

    async delete(id: number) {
        await this.findOne(id);
        const eliminado = await this.repository.delete(id);
        if (!eliminado) throw new AppError('Juego no encontrado', 404);
    }

    private async assertTipoDeJuegoExiste(id: number): Promise<void> {
        if (!await this.repository.findTipoDeJuegoById(id)) {
            throw new AppError('El tipo de juego indicado no existe', 400);
        }
    }

    private async validatePlataformas(ids: number[]): Promise<number[]> {
        const uniqueIds = [...new Set(ids)];
        const plataformas = await this.repository.findPlataformasByIds(uniqueIds);
        if (plataformas.length !== uniqueIds.length) {
            throw new AppError('Una o más plataformas no existen', 400);
        }
        return uniqueIds;
    }
}
