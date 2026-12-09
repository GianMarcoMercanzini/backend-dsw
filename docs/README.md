# Documentación de la API - Backend ClutchUp

Este directorio contiene la documentación técnica de la API REST del backend de **ClutchUp**, desarrollada con **Node.js, Express, TypeScript y MikroORM sobre MySQL**.

## Índice

- [Descripción general](#descripción-general)
- [Stack tecnológico](#stack-tecnológico)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Variables de entorno](#variables-de-entorno)
- [Scripts disponibles](#scripts-disponibles)
- [Ejecución](#ejecución)
- [URL base](#url-base)
- [Autenticación](#autenticación)
- [Resumen de endpoints](#resumen-de-endpoints)
- [Convenciones de respuesta](#convenciones-de-respuesta)
- [Datos de prueba](#datos-de-prueba)
- [Documentos relacionados](#documentos-relacionados)

---

## Descripción general

La API permite gestionar:

- Usuarios y autenticación mediante JWT almacenado en cookie `httpOnly`.
- Torneos y sus inscripciones.
- Equipos y sus jugadores.
- Juegos, plataformas, tipos de juego y tipos de torneo.
- Inscripciones individuales y por equipos.
- Operaciones administrativas protegidas por rol.

La aplicación expone una API REST bajo el prefijo `/api`.

---

## Stack tecnológico

| Componente | Tecnología |
|---|---|
| Runtime | Node.js |
| Lenguaje | TypeScript |
| Framework HTTP | Express 4.18.2 |
| ORM | MikroORM 5.8.10 |
| Base de datos | MySQL |
| Autenticación | JWT + cookie `httpOnly` |
| Hash de contraseñas | bcrypt |
| Validación/sanitización | Middlewares propios |
| Testing | Vitest |
| Package manager | pnpm 10.11.1 |

---

## Requisitos

- Node.js compatible con TypeScript 5.
- pnpm 10.11.1 o superior.
- MySQL disponible.
- Base de datos creada, por ejemplo `gestionTorneos`.

---

## Instalación

```bash
pnpm install
```

---

## Variables de entorno

```bash
cp .env.example .env
```

| Variable | Descripción | Ejemplo |
| :--- | :--- | :--- |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `PORT` | Puerto del servidor | `3000` |
| `CORS_ORIGIN` | Origen permitido para CORS | `http://localhost:5173` |
| `DB_NAME` | Nombre de la base de datos | `gestionTorneos` |
| `CLIENT_URL` | URL de conexión MySQL | `mysql://admin:admin@localhost:3306/gestionTorneos` |
| `SECRET_JWT_KEY` | Clave secreta para firmar JWT | `cambiar-por-un-secret` |

Ejemplo de `.env`:
```bash
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173
DB_NAME=gestionTorneos
CLIENT_URL=mysql://admin:admin@localhost:3306/gestionTorneos
SECRET_JWT_KEY=cambiar-por-un-secret
```

`CLIENT_URL` se utiliza como URL de conexión a MySQL en la configuración de MikroORM.

---

## Scripts disponibles

| Script | Descripción |
| :--- | :--- |
| `pnpm build` | Compila TypeScript con tsc. |
| `pnpm start:dev` | Ejecuta en modo desarrollo con tsc-watch. |
| `pnpm crearAdmin` | Compila y crea administradores iniciales. |
| `pnpm crearEntidades` | Compila y carga datos de demostración. |
| `pnpm test` | Ejecuta tests unitarios. |
| `pnpm test:integration` | Ejecuta tests de integración usando DB_NAME=gestionTorneosPruebas. |
| `pnpm test:all` | Ejecuta todos los tests. |
| `pnpm test:watch` | Ejecuta Vitest en modo watch. |

---

## Ejecución

Compilar:
```bash
pnpm build
```

Modo desarrollo:
```bash
pnpm start:dev
```

El servidor se inicia en:
```text
http://localhost:3000
```

La aplicación sincroniza el esquema de MikroORM al iniciar mediante `syncSchema()`.

---

## URL base
```text
http://localhost:3000/api
```

---

## Autenticación

La autenticación se realiza mediante JWT firmado y almacenado en una cookie:
`token_acceso`

Características:

    * httpOnly: true

    * sameSite: 'strict'

    * secure: true en producción

    * Duración: 1 hora

    * Payload: { id, nombreUsuario, rol }

El login acepta email o nombre de usuario en el campo identifier.

Ver documentación detallada en autenticacion.md.

---

## Resumen de endpoints

### Usuarios

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `POST` | `/api/usuarios/register` | Público |
| `POST` | `/api/usuarios/login` | Público |
| `POST` | `/api/usuarios/logout` | Público |
| `GET` | `/api/usuarios/ruta/protegida` | Autenticado |
| `GET` | `/api/usuarios/sin-equipo` | Autenticado |
| `GET` | `/api/usuarios` | Admin |
| `GET` | `/api/usuarios/:id` | Dueño o admin |
| `PUT/PATCH` | `/api/usuarios/:id` | Dueño o admin |
| `DELETE` | `/api/usuarios/:id` | Admin |
| `GET` | `/api/usuarios/admin/listado` | Admin |
| `DELETE` | `/api/usuarios/admin/:id` | Admin |

### Torneos

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `GET` | `/api/torneos` | Público |
| `GET` | `/api/torneos/:id` | Público |
| `POST` | `/api/torneos` | Admin |
| `PUT/PATCH` | `/api/torneos/:id` | Admin |
| `DELETE` | `/api/torneos/:id` | Admin |

### Inscripciones

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `POST` | `/api/inscripcion/individual` | Autenticado |
| `POST` | `/api/inscripcion/equipo` | Autenticado / capitán o admin |
| `GET` | `/api/inscripcion/mis-equipos` | Autenticado |
| `GET` | `/api/inscripcion/verificar/:torneoId/usuario/:usuarioId` | Dueño o admin |
| `GET` | `/api/inscripcion` | Admin |
| `GET` | `/api/inscripcion/:id` | Admin |
| `POST` | `/api/inscripcion` | Admin |
| `PUT/PATCH` | `/api/inscripcion/:id` | Admin |
| `DELETE` | `/api/inscripcion/:id` | Admin |

### Equipos

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `POST` | `/api/equipos` | Autenticado |
| `GET` | `/api/equipos` | Autenticado |
| `GET` | `/api/equipos/:id` | Autenticado |
| `PUT/PATCH` | `/api/equipos/:id` | Capitán o admin |
| `DELETE` | `/api/equipos/:id` | Capitán o admin |

### Juegos

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `GET` | `/api/juego` | Autenticado |
| `GET` | `/api/juego/:id` | Autenticado |
| `GET` | `/api/juego/:id/torneos` | Autenticado |
| `GET` | `/api/juego/:juegoId/torneos/activos` | Autenticado |
| `GET` | `/api/juego/:juegoId/torneos/finalizados` | Autenticado |
| `POST` | `/api/juego` | Admin |
| `PUT/PATCH` | `/api/juego/:id` | Admin |
| `DELETE` | `/api/juego/:id` | Admin |

### Plataformas

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `GET` | `/api/plataforma` | Admin |
| `POST` | `/api/plataforma` | Admin |
| `GET` | `/api/plataforma/:id` | Admin |
| `PUT/PATCH` | `/api/plataforma/:id` | Admin |
| `DELETE` | `/api/plataforma/:id` | Admin |

### Tipos de juego

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `GET` | `/api/tipoDeJuego` | Admin |
| `GET` | `/api/tipoDeJuego/:id` | Admin |
| `POST` | `/api/tipoDeJuego` | Admin |
| `PUT/PATCH` | `/api/tipoDeJuego/:id` | Admin |
| `DELETE` | `/api/tipoDeJuego/:id` | Admin |

### Tipos de torneo

| Método | Ruta | Acceso |
| :--- | :--- | :--- |
| `GET` | `/api/tipoDeTorneo` | Admin |
| `GET` | `/api/tipoDeTorneo/:id` | Admin |
| `POST` | `/api/tipoDeTorneo` | Admin |
| `PUT/PATCH` | `/api/tipoDeTorneo/:id` | Admin |
| `DELETE` | `/api/tipoDeTorneo/:id` | Admin |

El detalle de cada endpoint está en api.md.

---

## Convenciones de respuesta

Las respuestas exitosas suelen tener la forma:
```json
{
  "message": "Mensaje descriptivo",
  "data": {}
}
```

Los errores suelen tener la forma:
```json
{
  "message": "Descripción del error"
}
```

Los errores de validación de usuarios pueden incluir un arreglo:
```json
{
  "message": "Errores de validación",
  "errors": [
    "El nombre debe contener al menos 3 caracteres"
  ]
}
```

Códigos de estado utilizados:

| Código | Significado |
| :--- | :--- |
| `200` | Operación exitosa |
| `201` | Recurso creado |
| `400` | Error de validación o regla de negocio |
| `401` | No autenticado |
| `403` | Sin permisos |
| `404` | Recurso no encontrado |
| `409` | Conflicto |
| `500` | Error interno |

> **Nota:** Las fechas se envían y devuelven en formato **ISO 8601**.

---

## Datos de prueba

El script `pnpm crearEntidades` carga datos de demostración.

### Usuarios de prueba

| Email | Usuario | Contraseña |
| :--- | :--- | :--- |
| `lucia@clutchup.demo` | `luciafn` | `ClutchUp123!` |
| `mateo@clutchup.demo` | `mateog` | `ClutchUp123!` |
| `sofia@clutchup.demo` | `sofiam` | `ClutchUp123!` |
| `tomas@clutchup.demo` | `tomasr` | `ClutchUp123!` |
| `valentina@clutchup.demo` | `valentinal` | `ClutchUp123!` |
| `bruno@clutchup.demo` | `brunod` | `ClutchUp123!` |
| `diego@clutchup.demo` | `diegoa` | `ClutchUp123!` |

### Administrador demo creado por el seed (si no existe un admin)

| Email | Usuario | Contraseña |
| :--- | :--- | :--- |
| `admin@clutchup.demo` | `adminClutchUp` | `ClutchUpAdmin123!` |

### Administradores creados por `pnpm crearAdmin`

| Email | Usuario | Contraseña |
| :--- | :--- | :--- |
| `gianmarco@torneos.com` | `gianmarco` | `gianmarco123` |
| `emicerto@torneos.com` | `emicerto` | `emicerto123` |
| `auguslescano@torneos.com` | `augus` | `augusto123` |

> **Nota:** Estas credenciales son solo para desarrollo y demostración.

---

## Documentos relacionados

- [API detallada](./api.md)
- [Autenticación y permisos](./autenticacion-y-permisos.md)
- [Modelo de datos](./modelo-de-datos.md)
- [Pruebas](./pruebas.md)
