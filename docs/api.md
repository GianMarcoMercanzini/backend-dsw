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

* `user`: usuario normal.
* `admin`: administrador.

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

POST `/api/usuarios/register`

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

* nombre: mínimo 3 caracteres.

* apellido: mínimo 4 caracteres.

* email: formato válido y único.

* nombreUsuario: mínimo 6 caracteres y único.

* contrasenia: mínimo 8 caracteres.

* pais: mínimo 4 caracteres.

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

---

POST `/api/usuarios/login`

Inicia sesión. Acepta email o nombre de usuario en identifier.

Acceso: público.

Body:

```json
{
  "identifier": "lucia@example.com",
  "contrasenia": "clave1234"
}
```

También es válido:

```json
{
  "identifier": "luciagomez",
  "contrasenia": "clave1234"
}
```

Respuesta 200:

```json
{
  "message": "Login exitoso",
  "data": {
    "id": 1,
    "nombre": "Lucia",
    "email": "lucia@example.com",
    "nombreUsuario": "luciagomez",
    "rol": "user"
  }
}
```

Además, setea la cookie `token_acceso` con el JWT.

Errores:

* 401 si el usuario no existe o la contraseña es incorrecta.

---

POST `/api/usuarios/logout`

Cierra sesión eliminando la cookie `token_acceso`.

Acceso: público.

Respuesta 200:

```json
{
  "message": "Sesión cerrada con éxito"
}
```

---

GET `/api/usuarios/ruta/protegida`

Devuelve los datos actuales del usuario autenticado, leyéndolos desde la base de datos.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Acceso autorizado",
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

* 401 si no hay sesión o el usuario ya no existe.

---

GET `/api/usuarios/sin-equipo`

Devuelve usuarios que no pertenecen a ningún equipo.

Acceso: autenticado.

Respuesta 200:

```json
{
  "data": [
    {
      "id": 3,
      "nombre": "Sofia"
    }
  ]
}
```

---

GET `/api/usuarios`

Lista todos los usuarios sin incluir contraseñas.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Listado de usuarios obtenido exitosamente",
  "data": [
    {
      "id": 1,
      "nombre": "Lucia",
      "apellido": "Gomez",
      "email": "lucia@example.com",
      "nombreUsuario": "luciagomez",
      "pais": "Argentina",
      "rol": "user"
    }
  ]
}
```

---

GET `/api/usuarios/:id`

Obtiene un usuario por ID.

Acceso: dueño del usuario o admin.

Respuesta 200:

```json
{
  "message": "Usuario encontrado exitosamente",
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

* 401 sin sesión.

* 403 si no es dueño ni admin.

* 404 si no existe.

---

PUT/PATCH `/api/usuarios/:id`

Actualiza un usuario. Permite actualización parcial.

Acceso: dueño del usuario o admin.

Body posible:

```json
{
  "nombre": "Lucas",
  "pais": "Argentina"
}
```

Para cambiar la propia contraseña se debe enviar también contraseniaActual:

```json
{
  "contrasenia": "nuevaClave123",
  "contraseniaActual": "claveActual123"
}
```

Solo el propio usuario puede cambiar su contraseña. Un admin puede modificar los demás datos de otro usuario

El campo `rol` solo puede ser modificado por un admin. Si un usuario normal lo envía, se elimina del body.

Respuesta 200:

```json
{
  "message": "Perfil actualizado exitosamente",
  "data": {
    "id": 1,
    "nombre": "Lucas",
    "apellido": "Gomez",
    "email": "lucia@example.com",
    "nombreUsuario": "luciagomez",
    "pais": "Argentina",
    "rol": "user"
  }
}
```

Errores:

* 400 por validación, email/nombreUsuario duplicado o contraseña actual incorrecta.

* 401 sin sesión.

* 403 sin permisos, o intento de cambiar la contraseña de otro usuario.

---

DELETE `/api/usuarios/:id`

Elimina un usuario.

Acceso: admin.

Restricciones:

* Un admin no puede eliminarse a sí mismo.

* No se puede eliminar el único administrador del sistema.

* Si el usuario es capitán de un equipo, se reasigna la capitanía a otro miembro si existe.

* Si el usuario es el único integrante de un equipo inscripto en un torneo, la operación falla.

* Si el usuario es el único integrante de un equipo no inscripto, el equipo se elimina.

Respuesta 200:

```json
{
  "message": "Usuario luciafn eliminado con éxito. el capitán del equipo Los Pioneros ahora es mateog"
}
```

---

GET `/api/usuarios/admin/listado`

Lista detallada de usuarios para administración.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Listado de usuarios (admin)",
  "data": [
    {
      "id": 1,
      "nombre": "Lucia",
      "apellido": "Gomez",
      "email": "lucia@example.com",
      "nombreUsuario": "luciagomez",
      "pais": "Argentina",
      "rol": "user",
      "equiposMiembro": ["Los Pioneros"],
      "equiposCapitan": ["Los Pioneros"],
      "equiposSinOtrosMiembros": [],
      "torneosCreados": []
    }
  ]
}
```

---

DELETE `/api/usuarios/admin/:id`

Elimina un usuario usando la lógica administrativa de UsuarioService.deleteUser.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Usuario luciafn eliminado con éxito."
}
```

---

## Torneos

GET `/api/torneos`

Lista todos los torneos.

Acceso: público.

Incluye datos de `tipoDeTorneo`, `juego`, `creador`, `plataforma` e `inscripcion`. Agrega el campo calculado `estadoInscripcion`.

Valores posibles de `estadoInscripcion`:

* Proximamente: la fecha actual es anterior a fechaInicioIns.

* Abierta: la fecha actual está entre fechaInicioIns y fechaFinIns.

* Cerrada: la fecha actual es posterior a fechaFinIns.

Respuesta 200:

```json
{
  "message": "Torneos encontrados",
  "data": [
    {
      "id": 1,
      "nombre": "ClutchUp Open Valorant",
      "descripcionReglas": "Torneo individual de Valorant...",
      "cantJugadores": 64,
      "fechaInicio": "2024-07-15T10:00:00.000Z",
      "fechaFin": "2024-07-16T22:00:00.000Z",
      "fechaInicioIns": "2024-07-01T00:00:00.000Z",
      "fechaFinIns": "2024-07-10T23:59:00.000Z",
      "region": "Argentina",
      "estado": "Pendiente",
      "resultado": "A definir",
      "estadoInscripcion": "Abierta"
    }
  ]
}
```

---

GET `/api/torneos/:id`

Obtiene un torneo por ID con relaciones detalladas de inscripción.

Acceso: público.

Respuesta 200:

```json
{
  "message": "Torneo encontrado",
  "data": {
    "id": 1,
    "nombre": "ClutchUp Open Valorant",
    "estadoInscripcion": "Abierta",
    "inscripcion": {
      "id": 1,
      "estado": "abierta",
      "fechaApertura": "2024-07-01T00:00:00.000Z",
      "fechaCierre": "2024-07-10T23:59:00.000Z",
      "inscripcionesIndividuales": [],
      "inscripcionesEquipos": []
    }
  }
}
```

---

POST `/api/torneos`

Crea un torneo y su inscripción asociada en una transacción.

Acceso: admin.

Body requerido:

```json
{
  "nombre": "Torneo CS2 Equipos",
  "descripcionReglas": "Combate táctico en rondas...",
  "cantJugadoresEquipo": 5,
  "cantEquipos": 8,
  "cantJugadores": 40,
  "fechaInicio": "2024-07-15T18:00:00Z",
  "fechaFin": "2024-07-20T23:00:00Z",
  "fechaInicioIns": "2024-06-01T00:00:00Z",
  "fechaFinIns": "2024-07-10T23:59:00Z",
  "region": "Latinoamérica",
  "tipoDeTorneo": 2,
  "juego": 1,
  "plataforma": 1
}
```

Observaciones:

* tipoDeTorneo, juego y plataforma deben ser IDs numéricos.

* El creador se toma de la sesión autenticada, no del body.

* El torneo se crea con estado: "Pendiente" y resultado: "Pendiente".

* La inscripción se crea con estado: "abierta".

* cantJugadoresEquipo y cantEquipos son opcionales según el tipo de torneo.

Respuesta 201:

```json
{
  "message": "Torneo e inscripcion creados",
  "data": {
    "torneo": {
      "id": 1,
      "nombre": "Torneo CS2 Equipos",
      "estado": "Pendiente"
    },
    "inscripcion": {
      "id": 1,
      "estado": "abierta"
    }
  }
}
```

Errores:

* 400 por campos faltantes, IDs inválidos o error de negocio.

* 401 sin sesión.

* 403 si no es admin.

---

PUT/PATCH `/api/torneos/:id`

Actualiza un torneo.

Acceso: admin.

> **Nota:** El middleware sanitizeTorneoInput valida campos requeridos también en actualizaciones. Por lo tanto, para PUT/PATCH se recomienda enviar el conjunto completo de campos requeridos, no solo los modificados.

Body mínimo esperado:

```json
{
  "nombre": "Torneo CS2 Equipos - Edición Especial",
  "descripcionReglas": "Reglas actualizadas...",
  "cantJugadores": 40,
  "fechaInicio": "2024-07-15T18:00:00Z",
  "fechaFin": "2024-07-20T23:00:00Z",
  "fechaInicioIns": "2024-06-01T00:00:00Z",
  "fechaFinIns": "2024-07-10T23:59:00Z",
  "region": "Sudamérica",
  "tipoDeTorneo": 2,
  "juego": 1,
  "plataforma": 1
}
```

Respuesta 200:

```json
{
  "message": "Torneo actualizado",
  "data": {
    "id": 1,
    "nombre": "Torneo CS2 Equipos - Edición Especial"
  }
}
```

---

DELETE `/api/torneos/:id`

Elimina un torneo.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Torneo eliminado"
}
```

> **Nota:** La inscripción puede eliminarse en cascada según la configuración de MikroORM (Cascade.ALL).

---

## Inscripciones

POST `/api/inscripcion/individual`

Inscribe al usuario autenticado en un torneo individual.

Acceso: autenticado.

Body:

```json
{
  "torneoId": 1
}
```

Validaciones:

* El torneo debe existir.

* tipoDeTorneo.esIndividual debe ser true.

* La fecha actual debe estar dentro de fechaInicioIns y fechaFinIns.

* El usuario no debe estar ya inscripto.

Respuesta 201:

```json
{
  "message": "Inscripción individual realizada con éxito",
  "data": {
    "id": 1,
    "fechaInscripcion": "2024-07-01T12:00:00.000Z"
  }
}
```

Errores:

* 400 si el torneo no es individual, está fuera de fecha o ya está inscripto.

* 401 sin sesión.

---

POST `/api/inscripcion/equipo`

Inscribe un equipo en un torneo por equipos.

Acceso: autenticado. Solo el capitán del equipo o un admin pueden inscribirlo.

Body:

```json
{
  "torneoId": 2,
  "equipoId": 1
}
```

Validaciones:

* El torneo debe existir.

* tipoDeTorneo.esIndividual debe ser false.

* La fecha actual debe estar dentro del período de inscripción.

* El equipo debe existir.

* El usuario debe ser capitán del equipo o admin.

* El equipo no debe estar ya inscripto en ese torneo.

* Si cantJugadoresEquipo está definido, la cantidad de jugadores del equipo (jugadores.length + 1, incluyendo capitán) debe coincidir.

* Si cantEquipos está definido, no debe superarse el cupo.

Respuesta 201:

```json
{
  "message": "Equipo inscrito con éxito",
  "data": {
    "id": 1,
    "fechaInscripcion": "2024-07-01T12:00:00.000Z"
  }
}
```

Errores:

* 400 por reglas de negocio.

* 401 sin sesión.

* 403 si no es capitán ni admin.

---

GET `/api/inscripcion/mis-equipos`

Devuelve los equipos donde el usuario autenticado es capitán o jugador.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Equipos del usuario",
  "data": [
    {
      "id": 1,
      "nombre": "Los Pioneros",
      "capitan": {},
      "jugadores": []
    }
  ]
}
```

---

GET `/api/inscripcion/verificar/:torneoId/usuario/:usuarioId`

Verifica si un usuario está inscripto en un torneo.

Acceso: el propio usuario o admin.

Respuesta 200:

```json
{
  "message": "Estado de inscripción",
  "data": {
    "estaInscrito": true
  }
}
```

Errores:

* 401 sin sesión.

* 403 si consulta la inscripción de otro usuario sin ser admin.

---

GET `/api/inscripcion`

Lista todas las inscripciones con relaciones.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Listado de Inscripciones (Admin)",
  "data": []
}
```

---

GET `/api/inscripcion/:id`

Obtiene una inscripción por ID.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Inscripción encontrada",
  "data": {
    "id": 1,
    "estado": "abierta",
    "torneo": {},
    "inscripcionesIndividuales": [],
    "inscripcionesEquipos": []
  }
}
```

---

POST `/api/inscripcion`

Crea una inscripción manualmente.

Acceso: admin.

Body sanitizado:

```json
{
  "estado": "abierta",
  "fechaApertura": "2024-06-01T00:00:00Z",
  "fechaCierre": "2024-06-30T23:59:00Z",
  "torneo": 1
}
```

Respuesta 201:

```json
{
  "message": "Inscripción creada",
  "data": {
    "id": 1,
    "estado": "abierta"
  }
}
```

---

PUT/PATCH `/api/inscripcion/:id`

Actualiza una inscripción.

Acceso: admin.

Body posible:

```json
{
  "estado": "cerrada",
  "fechaApertura": "2024-06-01T00:00:00Z",
  "fechaCierre": "2024-06-30T23:59:00Z",
  "torneo": 1
}
```

Respuesta 200:

```json
{
  "message": "Inscripción actualizada"
}
```

---

DELETE `/api/inscripcion/:id`

Elimina una inscripción.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Inscripción eliminada"
}
```

---

## Equipos

POST `/api/equipos`

Crea un equipo.

Acceso: autenticado.

Body:

```json
{
  "nombre": "Stardust Crusaders",
  "descripcion": "Equipo competitivo de CS2",
  "capitan": 7,
  "jugadores": [1, 2, 3, 4]
}
```

Observaciones:

* capitan es obligatorio y corresponde al ID de un usuario.

* jugadores es opcional y contiene IDs de usuarios.

* nombre es único.

Respuesta 201:

```json
{
  "message": "Equipo creado correctamente",
  "data": {
    "id": 1,
    "nombre": "Stardust Crusaders",
    "descripcion": "Equipo competitivo de CS2",
    "capitan": {},
    "jugadores": []
  }
}
```

Errores:

* 400 si falta capitan.

* 401 sin sesión.

* 500 por error de persistencia, por ejemplo nombre duplicado.

---

GET `/api/equipos`

Lista todos los equipos con capitán y jugadores.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Se encontraron todos los equipos",
  "data": []
}
```

---

GET `/api/equipos/:id`

Obtiene un equipo por ID con capitán y jugadores.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Se encontró el equipo",
  "data": {
    "id": 1,
    "nombre": "Stardust Crusaders",
    "capitan": {},
    "jugadores": []
  }
}
```

---

PUT/PATCH `/api/equipos/:id`

Actualiza un equipo.

Acceso: capitán del equipo o admin.

Body posible:

```json
{
  "nombre": "Equipo Alpha - Actualizado",
  "descripcion": "Nueva descripción",
  "jugadores": [1, 2, 3]
}
```

Respuesta 200/201:

```json
{
  "message": "Equipo actualizado",
  "data": {
    "id": 1,
    "nombre": "Equipo Alpha - Actualizado"
  }
}
```

Errores:

* 401 sin sesión.

* 403 si no es capitán ni admin.

* 404 si el equipo no existe.

---

DELETE `/api/equipos/:id`

Elimina un equipo.

Acceso: capitán del equipo o admin.

Restricción:

No se puede eliminar un equipo que tenga inscripciones en torneos. En ese caso devuelve 409.

Respuesta 200:

```json
{
  "message": "Equipo eliminado",
  "data": {
    "id": 1,
    "nombre": "Stardust Crusaders"
  }
}
```

Errores:

* 409 si el equipo está inscripto en un torneo.

* 401 sin sesión.

* 403 sin permisos.

---

## Juegos

GET `/api/juego`

Lista todos los juegos con tipo de juego y plataformas.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Listado de Juegos",
  "data": []
}
```

---

GET `/api/juego/:id`

Obtiene un juego por ID.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Juego encontrado",
  "data": {
    "id": 1,
    "nombre": "Valorant",
    "descripcion": "Shooter táctico competitivo por equipos.",
    "tipoDeJuego": {},
    "plataformas": []
  }
}
```

---

GET `/api/juego/:id/torneos`

Obtiene un juego con sus torneos separados en activos y finalizados.

Acceso: autenticado.

Criterios:

* Activos: estado !== "finalizado" y fechaFin > ahora.

* Finalizados: estado === "finalizado" o fechaFin <= ahora.

Respuesta 200:

```json
{
  "message": "Juego con torneos encontrado",
  "data": {
    "juego": {},
    "torneosActivos": [],
    "torneosFinalizados": []
  }
}
```

---

GET `/api/juego/:juegoId/torneos/activos`

Lista solo los torneos activos de un juego.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Torneos activos del juego",
  "data": []
}
```

---

GET `/api/juego/:juegoId/torneos/finalizados`

Lista solo los torneos finalizados de un juego.

Acceso: autenticado.

Respuesta 200:

```json
{
  "message": "Torneos finalizados del juego",
  "data": []
}
```

---

POST `/api/juego`

Crea un juego.

Acceso: admin.

Body:

```json
{
  "nombre": "Counter-Strike 2",
  "descripcion": "Shooter táctico en equipo 5v5",
  "tipoDeJuego": 5,
  "plataformas": [1, 2]
}
```

Respuesta 201:

```json
{
  "message": "Juego agregado",
  "data": {
    "id": 1,
    "nombre": "Counter-Strike 2"
  }
}
```

---

PUT `/api/juego/:id`

Actualiza un juego.

Acceso: admin.

Body posible:

```json
{
  "nombre": "Counter-Strike 2 - Global Offensive",
  "descripcion": "Shooter táctico en equipo 5v5 con modo competitivo",
  "tipoDeJuego": 1,
  "plataformas": [1]
}
```

Respuesta 200:

```json
{
  "message": "Juego actualizado",
  "data": {}
}
```

---

DELETE `/api/juego/:id`

Elimina un juego.

Acceso: admin.

Respuesta 200:

```json
{
  "message": "Juego borrado"
}
```

---

## Plataformas

Todas las rutas requieren rol admin.

GET `/api/plataforma`

Lista plataformas.

Respuesta 200:

```json
{
  "message": "Lista de plataformas",
  "data": []
}
```

---

POST `/api/plataforma`

Crea una plataforma.

Body:

```json
{
  "nombre": "PlayStation 5",
  "descripcion": "Consola de Sony"
}
```

Respuesta 201:

```json
{
  "message": "Plataforma creada",
  "data": {
    "id": 1,
    "nombre": "PlayStation 5",
    "descripcion": "Consola de Sony"
  }
}
```

---

GET `/api/plataforma/:id`

Obtiene una plataforma por ID.

Respuesta 200:

```json
{
  "message": "Plataforma encontrada",
  "data": {}
}
```

---

PUT `/api/plataforma/:id`

Actualiza una plataforma.

Body posible:

```json
{
  "nombre": "PlayStation 5 - Edición Digital",
  "descripcion": "Consola de Sony edición digital"
}
```

Respuesta 200:

```json
{
  "message": "Plataforma actualizada",
  "data": {}
}
```

---

DELETE `/api/plataforma/:id`

Elimina una plataforma.

Respuesta 200:

```json
{
  "message": "Plataforma eliminada"
}
```

nombre y descripcion son únicos en la entidad Plataforma.

---

## Tipos de juego

Todas las rutas requieren rol admin.

GET `/api/tipoDeJuego`

Lista tipos de juego.

Respuesta 200:

```json
{
  "message": "Todos los tipos de juegos",
  "data": []
}
```

---

GET `/api/tipoDeJuego/:id`

Obtiene un tipo de juego por ID.

Respuesta 200:

```json
{
  "message": "Tipo de juego encontrado",
  "data": {}
}
```

---

POST `/api/tipoDeJuego`

Crea un tipo de juego.

Body:

```json
{
  "nombre": "Battle Royale",
  "descripcion": "Juegos donde múltiples jugadores luchan hasta que queda uno solo en pie"
}
```

Respuesta 201:

```json
{
  "message": "Tipo de Juego creado",
  "data": {}
}
```

---

PUT `/api/tipoDeJuego/:id`

Actualiza un tipo de juego.

Body posible:

```json
{
  "nombre": "Battle Royale",
  "descripcion": "Juegos battle royale con mecánicas avanzadas"
}
```

Respuesta 200:

```json
{
  "message": "Tipo de Juego actualizado",
  "data": {}
}
```

---

DELETE `/api/tipoDeJuego/:id`

Elimina un tipo de juego.

Respuesta 200:

```json
{
  "message": "Tipo de juego eliminado"
}
```

---

## Tipos de torneo

Todas las rutas requieren rol admin.

GET `/api/tipoDeTorneo`

Lista tipos de torneo.

Respuesta 200:

```json
{
  "message": "Todos los tipos de torneo",
  "data": []
}
```

---

GET `/api/tipoDeTorneo/:id`

Obtiene un tipo de torneo por ID.

Respuesta 200:

```json
{
  "message": "Se encontro el tipo de torneo",
  "data": {}
}
```

---

POST `/api/tipoDeTorneo`

Crea un tipo de torneo.

Body:

```json
{
  "nombre": "1v1",
  "descripcion": "1 jugador contra otro jugador",
  "esIndividual": true
}
```

Respuesta 201:

```json
{
  "message": "Tipo de Torneo creado",
  "data": {}
}
```

PUT `/api/tipoDeTorneo/:id`

Actualiza un tipo de torneo.

Body posible:

```json
{
  "nombre": "Eliminación Doble Mejorado",
  "descripcion": "Sistema de eliminación doble con formato mejorado",
  "esIndividual": false
}
```

Respuesta 200:

```json
{
  "message": "Tipo de torneo actualizado",
  "data": {}
}
```

---

DELETE `/api/tipoDeTorneo/:id`

Elimina un tipo de torneo.

Respuesta 200:

```json
{
  "message": "Tipo de torneo borrado"
}
```

---

## Ejemplos con curl

Login y guardado de cookie:

```bash
curl -i -c cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"identifier":"lucia@clutchup.demo","contrasenia":"ClutchUp123!"}' \
  http://localhost:3000/api/usuarios/login
```

Consultar ruta protegida:

```bash
curl -b cookies.txt http://localhost:3000/api/usuarios/ruta/protegida
```

Listar torneos públicos:

```bash
curl http://localhost:3000/api/torneos
```

Crear torneo como admin:

```bash
curl -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Torneo Demo",
    "descripcionReglas": "Reglas demo",
    "cantJugadores": 16,
    "fechaInicio": "2024-08-01T15:00:00Z",
    "fechaFin": "2024-08-02T22:00:00Z",
    "fechaInicioIns": "2024-07-01T00:00:00Z",
    "fechaFinIns": "2024-07-25T23:59:00Z",
    "region": "Argentina",
    "tipoDeTorneo": 1,
    "juego": 1,
    "plataforma": 1
  }' \
  http://localhost:3000/api/torneos
```

> **Nota:** El usuario de la cookie debe tener rol admin.




