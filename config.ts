import 'dotenv/config';

const esProduccion = process.env.NODE_ENV === 'production';
if (esProduccion && !process.env.SECRET_JWT_KEY) { 
    throw new Error('Falta SECRET_JWT_KEY en producción');
}
export const SECRET_JWT_KEY = 
process.env.SECRET_JWT_KEY ?? 'secreto-solo-para-desarrollo';
export const PORT = Number(process.env.PORT) || 3000;export const CORS_ORIGIN = process.env.CORS_ORIGIN || 
'http://localhost:5173';