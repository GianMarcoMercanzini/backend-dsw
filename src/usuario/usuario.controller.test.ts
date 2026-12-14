import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { validateUsuarioCreate } from './usuario.controller.js';

vi.mock('../shared/db/orm.js', () => ({
    orm: { em: { fork: vi.fn() } },
}));

function crearMocks(body: Record<string, unknown>) {
    const req = { body: { ...body } } as unknown as Request;
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const next = vi.fn() as unknown as NextFunction;
    return { req, res, next, status, json };
}

const bodyValido = {
    nombre: 'Lucia',
    apellido: 'Gomez',
    email: 'lucia@example.com',
    nombreUsuario: 'luciagomez',
    contrasenia: 'clave1234',
    pais: 'Argentina',
};

describe('validateUsuarioCreate', () => {
    it('acepta datos válidos y elimina el rol enviado en el registro público', () => {
        const { req, res, next, status } = crearMocks({ ...bodyValido, rol: 'admin' });

        validateUsuarioCreate(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(status).not.toHaveBeenCalled();
        expect(req.body.rol).toBeUndefined();
    });

    it('responde 400 cuando faltan campos requeridos', () => {
        const { req, res, next, status, json } = crearMocks({ nombre: 'Lucia' });

        validateUsuarioCreate(req, res, next);

        expect(status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
        expect(json).toHaveBeenCalledWith(expect.objectContaining({
            message: 'Errores de validación',
            errors: expect.arrayContaining([
                expect.objectContaining({ campo: 'apellido', mensaje: expect.any(String) }),
                expect.objectContaining({ campo: 'email', mensaje: expect.any(String) }),
            ]),
        }));
    });

    it('rechaza email, longitudes y tipos incorrectos', () => {
        const { req, res, next, status, json } = crearMocks({
            ...bodyValido,
            nombre: 12345,
            email: 'no-es-email',
            contrasenia: '1234',
        });

        validateUsuarioCreate(req, res, next);

        expect(status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
        expect(json).toHaveBeenCalledWith(expect.objectContaining({
            errors: expect.arrayContaining([
                expect.objectContaining({ campo: 'nombre' }),
                expect.objectContaining({ campo: 'email' }),
                expect.objectContaining({ campo: 'contrasenia' }),
            ]),
        }));
    });
});
