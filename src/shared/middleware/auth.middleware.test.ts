import { describe, it, expect, vi } from 'vitest';
import type { Request } from 'express';
import { requireAdmin, requireSelfOrAdmin } from './auth.middleware.js';

// evita conectarse a la base al importar el middleware

vi.mock('../db/orm.js', () => ({ orm: { em: { fork: vi.fn() } } }));
vi.mock('../../equipo/equipo.entity.js', () => ({ Equipo: class { } }));

function crearRes() {
    const res: any = { status: vi.fn(), json: vi.fn() };
    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);
    return res;
}

function crearReq(usuario: any, params: Record<string, string> = {}) {
    return { session: { usuario }, params } as unknown as Request;
}

describe('requireAdmin', () => {
    it('responde 401 si no hay sesión', () => {
        const res = crearRes();
        const next = vi.fn();
        requireAdmin(crearReq(null), res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    })

    it('responde 403 si el usuario no es admin', () => {
        const res = crearRes();
        const next = vi.fn();
        requireAdmin(crearReq({ id: 1, rol: 'user' }), res, next);
        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    })

    it('llama a next() si es admin', () => {
        const res = crearRes();
        const next = vi.fn();
        requireAdmin(crearReq({ id: 1, rol: 'admin' }), res, next);
        expect(next).toHaveBeenCalled();
    });
});

describe('requireSelfOrAdmin', () => { 
    it('permite al usuario operar sobre su propio id', () => { 
        const res = crearRes(); 
        const next = vi.fn(); 
        requireSelfOrAdmin(crearReq({ id: 5, rol: 'user' }, { id: '5' }), res, next); 
        expect(next).toHaveBeenCalled(); 
    }); 
    it('responde 403 si un usuario intenta operar sobre otro id', () => { 
        const res = crearRes(); 
        const next = vi.fn(); 
        requireSelfOrAdmin(crearReq({ id: 5, rol: 'user' }, { id: '9' }), res, next); 
        expect(res.status).toHaveBeenCalledWith(403); 
        expect(next).not.toHaveBeenCalled(); 
    }); 
    it('permite al admin operar sobre cualquier id', () => { 
        const res = crearRes(); 
        const next = vi.fn(); 
        requireSelfOrAdmin(crearReq({ id: 1, rol: 'admin' }, { id: '9' }), res, next); 
        expect(next).toHaveBeenCalled(); 
    }); 
});