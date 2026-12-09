# Pruebas

El proyecto usa **Vitest**.

## Comandos

| Comando | Descripción |
|---|---|
| `pnpm test` | Ejecuta tests unitarios. |
| `pnpm test:integration` | Ejecuta tests de integración con `DB_NAME=gestionTorneosPruebas`. |
| `pnpm test:all` | Ejecuta todos los tests. |
| `pnpm test:watch` | Ejecuta Vitest en modo watch. |

## Tests unitarios

Los tests unitarios no requieren una base de datos real. Se mockea `orm` cuando es necesario.

Archivos relevantes:

* `src/shared/middleware/auth.middleware.test.ts`
* `src/usuario/usuario.controller.test.ts`

Cubren:

* `requireAdmin`: 401 sin sesión, 403 si no es admin, next si es admin.
* `requireSelfOrAdmin`: permite al propio usuario, bloquea a otros, permite admin.
* `validateUsuarioCreate`: datos válidos, campos faltantes, longitudes inválidas, email inválido, campos no string y eliminación del campo `rol`.

![Resultado test integrador](./assets/testUnitario.png)

## Tests de integración

Los tests de integración usan una base MySQL real.

Comando:

```bash
pnpm test:integration
```

El script define:

```text
DB_NAME=gestionTorneosPruebas
```

El setup de integración:

```ts
beforeAll(async () => {
  await syncSchema()
})

afterAll(async () => {
  await orm.close(true)
})
```

Archivo relevante:

* `src/usuario/usuario.service.integration.test.ts`

Cubre:

* Eliminación de un capitán de equipo.

* Reasignación de capitanía a otro miembro.

* Verificación de que el capitán eliminado ya no existe.

* Verificación de que el nuevo capitán no queda duplicado en la lista de jugadores.

Requisitos para integración

* MySQL disponible.

* Base de datos `gestionTorneosPruebas`.

* Variables de entorno configuradas.

* Esquema sincronizable por MikroORM.

![Resultado test integrador](./assets/testIntegrador.png)