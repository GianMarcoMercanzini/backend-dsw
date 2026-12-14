import type { RequiredEntityData } from '@mikro-orm/core';
import type { EntityManager } from '@mikro-orm/mysql';
import { orm } from '../shared/db/orm.js';
import { Usuario } from './usuario.entity.js';
import { Equipo } from '../equipo/equipo.entity.js';
import { InscripcionEquipo } from '../inscripcion/inscripcionEquipo.entity.js';

export class UsuarioRepository {
    constructor(private readonly transactionalEm?: EntityManager) { }

    private get em(): EntityManager {
        // Fuera de una transacción se usa un EntityManager aislado por operación.
        return this.transactionalEm ?? orm.em.fork();
    }

    transaction<T>(work: (repository: UsuarioRepository) => Promise<T>): Promise<T> {
        return this.em.transactional((transactionalEm) => work(new UsuarioRepository(transactionalEm)));
    }

    findById(id: number) {
        return this.em.findOne(Usuario, { id });
    }

    findByIdWithTeams(id: number) {
        return this.em.findOne(Usuario, { id }, { populate: ['equipos'] });
    }

    findByEmail(email: string) {
        return this.em.findOne(Usuario, { email });
    }

    findByUsername(nombreUsuario: string) {
        return this.em.findOne(Usuario, { nombreUsuario });
    }

    findByEmailExcludingId(email: string, id: number) {
        return this.em.findOne(Usuario, { email, id: { $ne: id } });
    }

    findByUsernameExcludingId(nombreUsuario: string, id: number) {
        return this.em.findOne(Usuario, { nombreUsuario, id: { $ne: id } });
    }

    findByIdentifier(identifier: string) {
        return this.em.findOne(Usuario, {
            $or: [{ email: identifier }, { nombreUsuario: identifier }],
        });
    }

    async findAll() {
        return this.em.find(Usuario, {});
    }

    async create(data: RequiredEntityData<Usuario>) {
        const em = this.em;
        const usuario = em.create(Usuario, data);
        await em.persistAndFlush(usuario);
        return usuario;
    }

    async update(id: number, data: Partial<Usuario>) {
        const em = this.em;
        const usuario = await em.findOne(Usuario, { id });
        if (!usuario) return null;
        em.assign(usuario, data);
        await em.flush();
        return usuario;
    }

    async countAdmins() {
        return this.em.count(Usuario, { rol: 'admin' });
    }

    findTeamsByCaptain(usuarioId: number) {
        return this.em.find(Equipo, { capitan: usuarioId }, { populate: ['jugadores', 'capitan'] });
    }

    countTeamRegistrations(equipoId: number) {
        return this.em.count(InscripcionEquipo, { equipo: equipoId });
    }

    findTeamsByMember(usuarioId: number) {
        return this.em.find(Equipo, { jugadores: usuarioId }, { populate: ['jugadores'] });
    }

    removeTeam(equipo: Equipo) {
        this.em.remove(equipo);
    }

    removeUser(usuario: Usuario) {
        this.em.remove(usuario);
    }

    flush() {
        return this.em.flush();
    }

    findUsersWithoutTeam() {
        return this.em.createQueryBuilder(Usuario, 'usuario')
            .leftJoin('usuario.equipos', 'equipo')
            .select(['usuario.id', 'usuario.nombre'])
            .where({ 'equipo.id': null })
            .getResultList();
    }

    findForAdmin() {
        return this.em.find(Usuario, {}, {
            populate: ['equipos', 'equiposCapitan', 'equiposCapitan.jugadores', 'torneosCreados'],
            orderBy: { nombre: 'ASC' },
        });
    }
}
