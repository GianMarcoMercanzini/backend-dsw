# Autenticación y permisos

## Mecanismo

La API utiliza JWT firmado con `SECRET_JWT_KEY`.

El token se envía al cliente en una cookie:

```text
token_acceso
```

Configuración de la cookie:

| Atributo | Valor |
| :--- | :--- |
| `httpOnly` | `true` |
| `secure` | `true` solo en producción |
| `sameSite` | `strict` |
| `maxAge` | 1 hora |

El token contiene:

```json
{
  "id": 1,
  "nombreUsuario": "luciafn",
  "rol": "user"
}
```

> **Nota:** No se debe almacenar el token en localStorage ni en sessionStorage.

---

## Flujo de login

1. El cliente envía `POST /api/usuarios/login` con `identifier` y `contrasenia`.

2. El backend busca al usuario por email o nombreUsuario.

3. Verifica la contraseña con bcrypt.

4. Firma un JWT.

5. Responde con los datos públicos del usuario y setea la cookie `token_acceso`.

Ejemplo:

```json
POST /api/usuarios/login

Content-Type: application/json

{
  "identifier": "luciafn",
  "contrasenia": "ClutchUp123!"
}
```

---

## Middleware global de autenticación

En `app.ts` se aplica globalmente:

```ts
app.use(authMiddleware);
```

authMiddleware:

* Lee req.cookies.token_acceso.

* Inicializa req.session = { usuario: null }.

* Si no hay token, continúa sin usuario.

* Si el token es válido, setea req.session.usuario con el payload.

* Si el token es inválido o expiró, limpia la cookie y continúa sin usuario.

Las rutas protegidas usan middlewares adicionales.

---

## Middleware de autorización

requireAuth:

* Si no hay req.session.usuario, responde 401.

* Si hay usuario, llama a next().

requireAdmin:

* Si no hay sesión, responde 401.

* Si req.session.usuario.rol !== "admin", responde 403.

* Si es admin, llama a next().

requireSelfOrAdmin:

Se usa en rutas de usuario.

* Si no hay sesión, responde 401.

* Si el usuario es admin, permite.

* Si req.session.usuario.id === Number(req.params.id), permite.

* En caso contrario, responde 403.

requireOwnerOrAdmin:

Se usa en rutas de equipo.

* Si no hay sesión, responde 401.

* Si el usuario es admin, permite.

* Busca el equipo por req.params.id.

* Si el equipo no existe, responde 404.

* Si el usuario es el capitán del equipo, permite.

* En caso contrario, responde 403.

* Ante error interno, responde 500.

---

## Roles

| Rol | Descripción |
| :--- | :--- |
| `user` | Usuario normal. |
| `admin` | Administrador con acceso a operaciones de gestión. |

El registro público siempre asigna user. El rol admin se crea mediante scripts o servicios internos.

---

## Matriz de permisos

| Módulo | Acción | Público | Autenticado | Dueño/Capitán | Admin |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Usuarios | Registro/Login/Logout | Sí | Sí | — | Sí |
| Usuarios | Ver ruta protegida | No | Sí | — | Sí |
| Usuarios | Listar todos | No | No | No | Sí |
| Usuarios | Ver por ID | No | No | Sí | Sí |
| Usuarios | Actualizar | No | No | Sí | Sí |
| Usuarios | Eliminar | No | No | No | Sí |
| Torneos | Listar/Ver | Sí | Sí | — | Sí |
| Torneos | Crear/Actualizar/Eliminar | No | No | No | Sí |
| Inscripciones | Individual | No | Sí | — | Sí |
| Inscripciones | Equipo | No | Sí | Sí, si es capitán | Sí |
| Inscripciones | Verificar | No | No | Sí | Sí |
| Inscripciones | CRUD admin | No | No | No | Sí |
| Equipos | Crear | No | Sí | — | Sí |
| Equipos | Listar/Ver | No | Sí | — | Sí |
| Equipos | Actualizar/Eliminar | No | No | Sí, si es capitán | Sí |
| Juegos | Listar/Ver/Torneos | No | Sí | — | Sí |
| Juegos | Crear/Actualizar/Eliminar | No | No | No | Sí |
| Plataformas | CRUD | No | No | No | Sí |
| Tipos de juego | CRUD | No | No | No | Sí |
| Tipos de torneo | CRUD | No | No | No | Sí |

---

## CORS y cookies

El backend configura CORS con:

```ts
cors({
  origin: CORS_ORIGIN,
  credentials: true
})
```

El frontend debe enviar credenciales:

```js
fetch("http://localhost:3000/api/usuarios/ruta/protegida", {
  credentials: "include"
})
```

Sin credentials: "include", la cookie token_acceso no se envía.

---

## Errores de autenticación

| Código | Caso |
| :--- | :--- |
| `401` | No hay sesión, token inválido o usuario inexistente. |
| `403` | El usuario está autenticado pero no tiene permisos. |