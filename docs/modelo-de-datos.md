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

## Relaciones

![Modelo](./assets/gestionTorneos.png)

Notación del diagrama:

Línea continua:

* Relación identificadora (ej. tablas intermedias como `equipo_jugadores`).

* La clave foránea (FK) forma parte de la clave primaria (PK).

Línea punteada:

* Relación no identificadora (FK como atributo normal, ej `torneo -> tipo_de_torneo`).

* La clave foránea es un atributo ordinario, no forma parte de la PK.

Círculo relleno:

* Representa el lado de `Muchos` (N).

* El extremo opuesto sin círculo relleno representa `Uno` (1).

Rombo:

* Extremo con cardinalidad opcional / `0..1` (ej. torneo e inscripcion).

---

## Estados calculados

`InscripcionService.calcularEstadoInscripcion` calcula un estado de inscripción para torneos:

| Condición | Estado |
| :--- | :--- |
| `ahora` < `fechaInicioIns` | Proximamente |
| `fechaInicioIns` <= `ahora` <= `fechaFinIns` | Abierta |
| `ahora` > `fechaFinIns` | Cerrada |

Este valor se agrega en las respuestas de torneos como `estadoInscripcion`.