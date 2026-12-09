# API detallada - Backend ClutchUp

URL base:

```text
http://localhost:3000/api
```

Todos los endpoints reciben y devuelven JSON, excepto el manejo de cookies de autenticación.

## Convenciones

### Autenticación
La cookie de sesión se llama:

```text
token_acceso
```

Para probar endpoints protegidos desde un cliente HTTP se debe enviar la cookie devuelta por el login.

---

### Roles

`user`: usuario normal.
`admin`: administrador.

---

### Formatos

IDs: numéricos.

Fechas: ISO 8601, por ejemplo `2024-07-15T18:00:00Z`.

Body JSON: `Content-Type: application/json`.

---

### Respuestas

Formato general:

```json
{
  "message": "Mensaje",
  "data": {}
}
```

---

## Usuarios

## POST ## `/api/usuarios/register`

Registra un usuario normal. El rol enviado en el body es ignorado y se asigna `user`.

Acceso: público.

Body requerido:

```json
{
  "nombre": "Lucia",
  "apellido": "Gomez",
  "email": "lucia@example.com",
  "nombreUsuario": "luciagomez",
  "contrasenia": "clave1234",
  "pais": "Argentina"
}
```

Validaciones principales:

    * `nombre`: mínimo 3 caracteres.

    * `apellido`: mínimo 4 caracteres.

    * `email`: formato válido y único.

    * `nombreUsuario`: mínimo 6 caracteres y único.

    * `contrasenia`: mínimo 8 caracteres.

    * `pais`: mínimo 4 caracteres.

Respuesta 201:

```json
{
  "message": "Usuario creado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Lucia",
    "apellido": "Gomez",
    "email": "lucia@example.com",
    "nombreUsuario": "luciagomez",
    "pais": "Argentina",
    "rol": "user"
  }
}
```

Errores:

    * 400 con { message: "Errores de validación", errors: [] }.

    * 400 si el email o nombre de usuario ya existen.