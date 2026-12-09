# Modelo de datos

El modelo está implementado con MikroORM sobre MySQL.

Todas las entidades heredan de `BaseEntity`, que define:

```ts
@PrimaryKey()
id!: number;
```

---

## Entidades

### Usuario

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido |
| `apellido` | `string` | requerido |
| `email` | `string` | requerido, único |
| `nombreUsuario` | `string` | requerido, único |
| `contrasenia` | `string` | requerido, oculto en serialización |
| `pais` | `string` | requerido |
| `rol` | `string` | requerido, default `user` |

Relaciones:

* equipos: ManyToMany con Equipo.jugadores.

* equiposCapitan: OneToMany con Equipo.capitan.

* torneosCreados: OneToMany con Torneo.creador.

* inscripciones: OneToMany con InscripcionIndividual.usuario.

---

### Equipo

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido, único |
| `descripcion` | `string` | opcional |

Relaciones:

* capitan: ManyToOne con Usuario, requerido.

* jugadores: ManyToMany con Usuario.equipos, owner.

---

### Torneo

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido |
| `descripcionReglas` | `string` | requerido |
| `cantJugadoresEquipo` | `number` | opcional |
| `cantEquipos` | `number` | opcional |
| `cantJugadores` | `number` | requerido |
| `fechaInicio` | `Date` | requerido |
| `fechaFin` | `Date` | requerido |
| `fechaInicioIns` | `Date` | requerido |
| `fechaFinIns` | `Date` | requerido |
| `resultado` | `string` | opcional |
| `region` | `string` | requerido |
| `estado` | `string` | requerido |
| `tipoDeTorneo` | `Rel<TipoDeTorneo>` | requerido |
| `juego` | `Rel<Juego>` | requerido |
| `creador` | `Rel<Usuario>` | requerido |
| `plataforma` | `Rel<Plataforma>` | requerido |
| `inscripcion` | `Rel<Inscripcion>` | OneToOne, owner, cascade ALL |

Estados usados en seeds y servicios:

* Pendiente

* En curso

* finalizado

El servicio de creación fija estado: "Pendiente" y resultado: "Pendiente".

---

### Inscripcion

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `estado` | `string` | requerido, default `abierta` |
| `fechaApertura` | `Date` | requerido |
| `fechaCierre` | `Date` | requerido |

Relaciones:

* inscripcionesIndividuales: OneToMany con InscripcionIndividual.

* inscripcionesEquipos: OneToMany con InscripcionEquipo.

* torneo: OneToOne con Torneo.inscripcion, requerido.

---

### InscripcionIndividual

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `fechaInscripcion` | `Date` | requerido, default ahora |
| `inscripcion` | `Rel<Inscripcion>` | requerido |
| `usuario` | `Rel<Usuario>` | requerido |

---

### InscripcionEquipo

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `fechaInscripcion` | `Date` | requerido, default ahora |
| `inscripcion` | `Rel<Inscripcion>` | requerido |
| `equipo` | `Rel<Equipo>` | requerido |

---

### Juego

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido, único |
| `descripcion` | `string` | requerido |
| `tipoDeJuego` | `Rel<TipoDeJuego>` | requerido |
| `torneos` | `Collection<Torneo>` | OneToMany, cascade ALL |
| `plataformas` | `Plataforma[]` | ManyToMany, owner, cascade ALL |

---

### TipoDeJuego

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido, único |
| `descripcion` | `string` | requerido |
| `juegos` | `Collection<Juego>` | OneToMany, cascade ALL |

---

### Plataforma

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido, único |
| `descripcion` | `string` | requerido, único |
| `juegos` | `Collection<Juego>` | ManyToMany inversa |
| `torneos` | `Collection<Torneo>` | OneToMany |

---

### TipoDeTorneo

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| `id` | `number` | PK |
| `nombre` | `string` | requerido, único |
| `descripcion` | `string` | requerido |
| `esIndividual` | `boolean` | requerido |
| `torneos` | `Collection<Torneo>` | OneToMany, cascade ALL |

---

## Relaciones principales

![Modelo](./assets/gestionTorneos.png)

```text
Usuario 1---N Equipo (capitan)
Usuario N---M Equipo (jugadores)
Usuario 1---N Torneo (creador)
Usuario 1---N InscripcionIndividual

Equipo 1---N InscripcionEquipo
Torneo 1---1 Inscripcion
Inscripcion 1---N InscripcionIndividual
Inscripcion 1---N InscripcionEquipo

Juego N---1 TipoDeJuego
Juego N---M Plataforma
Juego 1---N Torneo

Torneo N---1 TipoDeTorneo
Torneo N---1 Juego
Torneo N---1 Plataforma
```

## Estados calculados

`InscripcionService.calcularEstadoInscripcion` calcula un estado de inscripción para torneos:

| Condición | Estado |
| :--- | :--- |
| `ahora` < `fechaInicioIns` | Proximamente |
| `fechaInicioIns` <= `ahora` <= `fechaFinIns` | Abierta |
| `ahora` > `fechaFinIns` | Cerrada |

Este valor se agrega en las respuestas de torneos como `estadoInscripcion`.