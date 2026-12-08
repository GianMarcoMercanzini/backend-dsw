import 'reflect-metadata';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { orm } from '../shared/db/orm.js';
import { Usuario } from './usuario.entity.js';
import { Equipo } from '../equipo/equipo.entity.js';
import { UsuarioService } from './usuario.service.js';

describe('Integración: UsuarioService.deleteUser', () => {
    let equipoId: number;
    let capitanId: number;
    let suplenteId: number;

    beforeAll(async () => {
    const em = orm.em.fork();
    const sufijo = Date.now();

    const capitan = em.create(Usuario, {
        nombre: 'Capitan',
        apellido: 'Prueba',
        email: `cap_${sufijo}@test.com`,
        nombreUsuario: `cap_${sufijo}`,
        contrasenia: 'hash_de_prueba',
        pais: 'Argentina',
        rol: 'user',
    });

    const suplente = em.create(Usuario, {
        nombre: 'Suplente',
        apellido: 'Prueba',
        email: `sup_${sufijo}@test.com`,
        nombreUsuario: `sup_${sufijo}`,
        contrasenia: 'hash_de_prueba',
        pais: 'Argentina',
        rol: 'user',
    });

    const equipo = em.create(Equipo, {
        nombre: `Equipo_${sufijo}`,
        capitan,
    });
    equipo.jugadores.add(suplente);

    await em.persistAndFlush([capitan, suplente, equipo]);
        capitanId = capitan.id!;
        suplenteId = suplente.id!;
        equipoId = equipo.id!;
    });

    afterAll(async () => {
        const em = orm.em.fork();
        const equipo = await em.findOne(Equipo, { id: equipoId });
            if (equipo) em.remove(equipo);
        const suplente = await em.findOne(Usuario, { id: suplenteId });
            if (suplente) em.remove(suplente);
        await em.flush();
    });

    it('elimina al capitán en MySQL y reasigna la capitanía al otro miembro', async () => {
    // Ejecuta la lógica real de eliminación de usuario
    await UsuarioService.deleteUser(capitanId);

    // Usa un EntityManager nuevo para leer el estado real persistido en MySQL
    const emVerificacion = orm.em.fork();
    const capitanBorrado = await emVerificacion.findOne(Usuario, { id: capitanId });
    const equipoActualizado = await emVerificacion.findOne(
        Equipo,
        { id: equipoId },
        { populate: ['capitan', 'jugadores'] }
    );

    // Verifica que el capitán haya sido eliminado, que el suplente sea el nuevo capitán y aparte no esté en la lista de miembros
    expect(capitanBorrado).toBeNull();
    expect(equipoActualizado?.capitan.id).toBe(suplenteId);
    expect(equipoActualizado?.jugadores.getItems().map((j) => j.id)).not.toContain(suplenteId);
    });
});