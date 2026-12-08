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
    it('llama a next() con datos válidos y elimina rol si viene en el body', () => {
    const { req, res, next, status } = crearMocks({
        ...bodyValido,
        rol: 'admin',
    });

    validateUsuarioCreate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(status).not.toHaveBeenCalled();
    expect(req.body.rol).toBeUndefined();
    });

    it('responde 400 cuando faltan campos requeridos', () => {
    const { req, res, next, status, json } = crearMocks({
        nombre: 'Lucia',
    });

    validateUsuarioCreate(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
    expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
        message: 'Errores de validación',
        errors: expect.arrayContaining([
            expect.stringContaining('Faltan campos requeridos:'),
            ]),
        })
    );
});

    it('responde 400 cuando hay longitudes inválidas o email mal formado', () => {
    const { req, res, next, status, json } = crearMocks({
        nombre: 'Lu',
        apellido: 'Go',
        email: 'no-es-email',
        nombreUsuario: 'lu12',
        contrasenia: '1234',
        pais: 'Arg',
    });

    validateUsuarioCreate(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
    expect(json).toHaveBeenCalledWith({
        message: 'Errores de validación',
        errors: [
        'El nombre debe contener al menos 3 caracteres',
        'El apellido debe contener al menos 4 caracteres',
        'El formato del email es inválido',
        'El nombre de usuario debe contener al menos 6 caracteres',
        'La contraseña debe tener al menos 8 caracteres',
        'El país debe contener al menos 4 caracteres',
        ],
    });
});

    it('responde 400 si algún campo no es string', () => {
    const { req, res, next, status, json } = crearMocks({
        ...bodyValido,
        nombre: 12345,
    });

    validateUsuarioCreate(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
    expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
        errors: expect.arrayContaining([
            'Los siguientes campos deben ser texto: nombre',
                ]),
            })
        );
    });
});