import { z } from 'zod';

const nombre = z.string().trim().min(3).max(100);
const apellido = z.string().trim().min(4).max(100);
const email = z.string().trim().email();
const nombreUsuario = z.string().trim().min(6).max(40);
const contrasenia = z.string().min(8).max(100);
const pais = z.string().trim().min(4).max(100);

// El registro público nunca acepta el rol: el servicio fuerza el valor "user".
export const usuarioCreateSchema = z.object({
    nombre,
    apellido,
    email,
    nombreUsuario,
    contrasenia,
    pais,
});

export const usuarioUpdateSchema = z.object({
    nombre: nombre.optional(),
    apellido: apellido.optional(),
    email: email.optional(),
    nombreUsuario: nombreUsuario.optional(),
    contrasenia: contrasenia.optional(),
    // Se valida, pero UsuarioService la separa antes de enviar los datos al repositorio.
    contraseniaActual: z.string().min(1, 'Ingrese su contraseña actual').optional(),
    pais: pais.optional(),
    rol: z.enum(['user', 'admin']).optional(),
}).refine(
    (data) => Object.keys(data).some((key) => key !== 'contraseniaActual'),
    'Debe proporcionar al menos un campo para actualizar',
);

export const loginSchema = z.object({
    identifier: z.string().trim().min(1, 'Ingrese su email o nombre de usuario'),
    contrasenia: z.string().min(1, 'Ingrese su contraseña'),
});
