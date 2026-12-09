import { orm } from "../shared/db/orm.js";
import { TipoDeTorneo } from "../tipoDeTorneo/tipoDeTorneo.entity.js";
import { TipoDeJuego } from "../tipoDeJuego/tipoDeJuego.entity.js";
import { Plataforma } from "../plataforma/plataforma.entity.js";
import { Juego } from "../juego/juego.entity.js";
import { Usuario } from "../usuario/usuario.entity.js";
import { Equipo } from "../equipo/equipo.entity.js";
import { Torneo } from "../torneo/torneo.entity.js";
import { Inscripcion } from "../inscripcion/inscripcion.entity.js";
import bcrypt from "bcrypt";



const tiposDeTorneoSeed = [
    {
        nombre: "Individual",
        descripcion: "Cada jugador compite por su cuenta.",
        esIndividual: true,
    },
    {
        nombre: "Por equipos",
        descripcion: "Compiten equipos conformados por varios jugadores.",
        esIndividual: false,
    },
];

const tiposDeJuegoSeed = [
    {
        nombre: "Shooter",
        descripcion: "Juegos de disparos en primera o tercera persona.",
    },
    {
        nombre: "MOBA",
        descripcion: "Juegos de arena de batalla multijugador en línea.",
    },
    {
        nombre: "Deportes",
        descripcion: "Simuladores y competiciones deportivas.",
    },
    {
        nombre: "Estrategia",
        descripcion: "Juegos basados en planificación y decisiones tácticas.",
    },
    {
        nombre: "Lucha",
        descripcion: "Juegos de combate entre uno o varios luchadores.",
    },
];

// En Plataforma, nombre Y descripción tienen que ser únicos.
const plataformasSeed = [
    { nombre: "PC", descripcion: "Computadoras de escritorio y notebooks." },
    { nombre: "PlayStation", descripcion: "Consolas de la familia PlayStation." },
    { nombre: "Xbox", descripcion: "Consolas de la familia Xbox." },
    { nombre: "Nintendo Switch", descripcion: "Consola híbrida de Nintendo." },
    { nombre: "Mobile", descripcion: "Teléfonos y tablets Android o iOS." },
];

const juegosSeed = [
    {
        nombre: "Valorant",
        descripcion: "Shooter táctico competitivo por equipos.",
        tipoDeJuego: "Shooter",
        plataformas: ["PC"],
    },
    {
        nombre: "Counter-Strike 2",
        descripcion: "Shooter táctico competitivo por rondas.",
        tipoDeJuego: "Shooter",
        plataformas: ["PC"],
    },
    {
        nombre: "League of Legends",
        descripcion: "MOBA competitivo de estrategia por equipos.",
        tipoDeJuego: "MOBA",
        plataformas: ["PC"],
    },
    {
        nombre: "Dota 2",
        descripcion: "MOBA de estrategia y competición por equipos.",
        tipoDeJuego: "MOBA",
        plataformas: ["PC"],
    },
    {
        nombre: "EA Sports FC 26",
        descripcion: "Simulador de fútbol competitivo.",
        tipoDeJuego: "Deportes",
        plataformas: ["PC", "PlayStation", "Xbox"],
    },
    {
        nombre: "Rocket League",
        descripcion: "Competición deportiva de fútbol con vehículos.",
        tipoDeJuego: "Deportes",
        plataformas: ["PC", "PlayStation", "Xbox", "Nintendo Switch"],
    },
    {
        nombre: "Street Fighter 6",
        descripcion: "Juego de lucha competitivo uno contra uno.",
        tipoDeJuego: "Lucha",
        plataformas: ["PC", "PlayStation", "Xbox"],
    },
];

const usuariosSeed = [
    {
        clave: "lucia",
        nombre: "Lucía",
        apellido: "Fernández",
        email: "lucia@clutchup.demo",
        nombreUsuario: "luciafn",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
    {
        clave: "mateo",
        nombre: "Mateo",
        apellido: "García",
        email: "mateo@clutchup.demo",
        nombreUsuario: "mateog",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
    {
        clave: "sofia",
        nombre: "Sofía",
        apellido: "Martínez",
        email: "sofia@clutchup.demo",
        nombreUsuario: "sofiam",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
    {
        clave: "tomas",
        nombre: "Tomás",
        apellido: "Romero",
        email: "tomas@clutchup.demo",
        nombreUsuario: "tomasr",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
    {
        clave: "valentina",
        nombre: "Valentina",
        apellido: "López",
        email: "valentina@clutchup.demo",
        nombreUsuario: "valentinal",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
    {
        clave: "bruno",
        nombre: "Bruno",
        apellido: "Díaz",
        email: "bruno@clutchup.demo",
        nombreUsuario: "brunod",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
    {
        clave: "diego",
        nombre: "Diego",
        apellido: "Acosta",
        email: "diego@clutchup.demo",
        nombreUsuario: "diegoa",
        contrasenia: "ClutchUp123!",
        pais: "Argentina",
    },
];

const equiposSeed = [
    {
        nombre: "Los Pioneros",
        descripcion: "Equipo competitivo orientado a shooters y estrategia.",
        capitan: "lucia",
        jugadores: ["mateo", "sofia", "tomas", "valentina"],
    },
    {
        nombre: "Pixel Warriors",
        descripcion: "Equipo enfocado en competiciones online.",
        capitan: "mateo",
        jugadores: ["lucia", "bruno", "diego", "sofia"],
    },
    {
        nombre: "Fénix Gaming",
        descripcion: "Plantel versátil para torneos por equipos.",
        capitan: "sofia",
        jugadores: ["mateo", "tomas", "valentina", "diego"],
    },
    {
        nombre: "Andes Esports",
        descripcion: "Equipo amateur de la región.",
        capitan: "tomas",
        jugadores: ["lucia", "sofia", "bruno", "diego"],
    },
    {
        nombre: "Código Rojo",
        descripcion: "Equipo competitivo de comunidad.",
        capitan: "valentina",
        jugadores: ["lucia", "mateo", "bruno", "diego"],
    },
];

// Días relativos a la fecha de ejecución. Los torneos pendientes tienen
// fechas de inscripción abiertas o cerradas; los demás están en curso o finalizados.
const torneosSeed = [
    {
        nombre: "ClutchUp Open Valorant",
        descripcionReglas: "Torneo individual de Valorant. Formato eliminatorio. Se aplican las reglas oficiales del juego.",
        tipoDeTorneo: "Individual",
        juego: "Valorant",
        plataforma: "PC",
        estado: "Pendiente",
        resultado: "A definir",
        region: "Argentina",
        cantJugadores: 64,
        cantJugadoresEquipo: undefined,
        cantEquipos: undefined,
        inscripcionDesde: -3,
        inscripcionHasta: 5,
        inicio: 8,
        fin: 9,
    },
    {
        nombre: "Copa League of Legends 5v5",
        descripcionReglas: "Competencia por equipos de cinco jugadores. Fase de grupos y eliminación directa.",
        tipoDeTorneo: "Por equipos",
        juego: "League of Legends",
        plataforma: "PC",
        estado: "Pendiente",
        resultado: "A definir",
        region: "Argentina",
        cantJugadores: 40,
        cantJugadoresEquipo: 5,
        cantEquipos: 8,
        inscripcionDesde: -2,
        inscripcionHasta: 6,
        inicio: 9,
        fin: 10,
    },
    {
        nombre: "Liga CS2 Rosario",
        descripcionReglas: "Liga por equipos de cinco integrantes. Partidas al mejor de tres mapas.",
        tipoDeTorneo: "Por equipos",
        juego: "Counter-Strike 2",
        plataforma: "PC",
        estado: "En curso",
        resultado: "Fase regular en disputa",
        region: "Rosario, Argentina",
        cantJugadores: 40,
        cantJugadoresEquipo: 5,
        cantEquipos: 8,
        inscripcionDesde: -14,
        inscripcionHasta: -8,
        inicio: -1,
        fin: 3,
    },
    {
        nombre: "EA Sports FC 26 Champions",
        descripcionReglas: "Competencia individual de fútbol virtual. Eliminación directa.",
        tipoDeTorneo: "Individual",
        juego: "EA Sports FC 26",
        plataforma: "PlayStation",
        estado: "En curso",
        resultado: "Semifinales",
        region: "Argentina",
        cantJugadores: 32,
        cantJugadoresEquipo: undefined,
        cantEquipos: undefined,
        inscripcionDesde: -13,
        inscripcionHasta: -7,
        inicio: -1,
        fin: 2,
    },
    {
        nombre: "Rocket League Open",
        descripcionReglas: "Torneo por equipos. Planteles de cinco integrantes para esta competencia de demostración.",
        tipoDeTorneo: "Por equipos",
        juego: "Rocket League",
        plataforma: "PC",
        estado: "finalizado",
        resultado: "Campeón: Los Pioneros",
        region: "Argentina",
        cantJugadores: 40,
        cantJugadoresEquipo: 5,
        cantEquipos: 8,
        inscripcionDesde: -26,
        inscripcionHasta: -21,
        inicio: -19,
        fin: -17,
    },
    {
        nombre: "Street Fighter 6 Arena",
        descripcionReglas: "Competencia individual uno contra uno. Cuadro de eliminación directa.",
        tipoDeTorneo: "Individual",
        juego: "Street Fighter 6",
        plataforma: "PlayStation",
        estado: "finalizado",
        resultado: "Campeona: Lucía Fernández",
        region: "Argentina",
        cantJugadores: 16,
        cantJugadoresEquipo: undefined,
        cantEquipos: undefined,
        inscripcionDesde: -32,
        inscripcionHasta: -27,
        inicio: -25,
        fin: -24,
    },
    {
        nombre: "Dota 2 Copa del Río",
        descripcionReglas: "Torneo por equipos de cinco jugadores. Inscripción cerrada y comienzo próximo.",
        tipoDeTorneo: "Por equipos",
        juego: "Dota 2",
        plataforma: "PC",
        estado: "Pendiente",
        resultado: "Cuadro de competencia pendiente",
        region: "Argentina",
        cantJugadores: 40,
        cantJugadoresEquipo: 5,
        cantEquipos: 8,
        inscripcionDesde: -15,
        inscripcionHasta: -2,
        inicio: 3,
        fin: 4,
    },
];

// Se toma el día local en que se ejecuta el seed, sin depender de una fecha fija.
const hoy = new Date();
hoy.setHours(0, 0, 0, 0);

function fechaRelativa(dias: number, hora = 12, minutos = 0): Date {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() + dias);
    fecha.setHours(hora, minutos, 0, 0);
    return fecha;
}

async function obtenerOCrear(
    em: any,
    entidad: any,
    criterio: any,
    datos: any,
    etiqueta: string,
): Promise<any> {
    const existente = await em.findOne(entidad, criterio);
    if (existente) {
        console.log(`Ya existe: ${etiqueta}`);
        return existente;
    }

    const nuevo = em.create(entidad, datos);
    em.persist(nuevo);
    console.log(`Creado: ${etiqueta}`);
    return nuevo;
}

async function seed() {
    const em = orm.em.fork();

    try {
        // Permite ejecutar el seed incluso antes de iniciar el servidor por primera vez.
        // await orm.getSchemaGenerator().updateSchema();
        console.log("\n=== Cargando datos de demostración de ClutchUp ===\n");

        // 1. Tipos de torneo.
        const tiposTorneo = new Map<string, TipoDeTorneo>();
        for (const datos of tiposDeTorneoSeed) {
            const tipo = await obtenerOCrear(
                em,
                TipoDeTorneo,
                { nombre: datos.nombre },
                datos,
                `tipo de torneo ${datos.nombre}`,
            );
            tiposTorneo.set(datos.nombre, tipo);
        }
        await em.flush();

        // 2. Tipos de juego.
        const tiposJuego = new Map<string, TipoDeJuego>();
        for (const datos of tiposDeJuegoSeed) {
            const tipo = await obtenerOCrear(
                em,
                TipoDeJuego,
                { nombre: datos.nombre },
                datos,
                `tipo de juego ${datos.nombre}`,
            );
            tiposJuego.set(datos.nombre, tipo);
        }
        await em.flush();

        // 3. Plataformas.
        const plataformas = new Map<string, Plataforma>();
        for (const datos of plataformasSeed) {
            const plataforma = await obtenerOCrear(
                em,
                Plataforma,
                { nombre: datos.nombre },
                datos,
                `plataforma ${datos.nombre}`,
            );
            plataformas.set(datos.nombre, plataforma);
        }
        await em.flush();

        // 4. Juegos y sus relaciones con tipo de juego y plataformas.
        const juegos = new Map<string, Juego>();
        for (const datos of juegosSeed) {
            const tipo = tiposJuego.get(datos.tipoDeJuego);
            if (!tipo) throw new Error(`No existe el tipo de juego ${datos.tipoDeJuego}`);

            const plataformasDelJuego = datos.plataformas.map((nombre) => {
                const plataforma = plataformas.get(nombre);
                if (!plataforma) throw new Error(`No existe la plataforma ${nombre}`);
                return plataforma;
            });

            const juego = await obtenerOCrear(
                em,
                Juego,
                { nombre: datos.nombre },
                {
                    nombre: datos.nombre,
                    descripcion: datos.descripcion,
                    tipoDeJuego: tipo,
                    plataformas: plataformasDelJuego,
                },
                `juego ${datos.nombre}`,
            );
            juegos.set(datos.nombre, juego);
        }
        await em.flush();

        // 5. Usuarios de demostración. Se guardan con contraseña hasheada.
        const usuarios = new Map<string, Usuario>();

        // Reutilizar un administrador existente (por ejemplo, creado con pnpm crearAdmin).
        let administrador = await em.findOne(Usuario, { rol: "admin" });
        if (!administrador) {
            const claveAdmin = "ClutchUpAdmin123!";
            const adminHash = await bcrypt.hash(claveAdmin, 10);
            administrador = em.create(Usuario, {
                nombre: "Admin",
                apellido: "ClutchUp",
                email: "admin@clutchup.demo",
                nombreUsuario: "adminClutchUp",
                contrasenia: adminHash,
                pais: "Argentina",
                rol: "admin",
            });
            em.persist(administrador);
            console.log("Creado administrador demo: admin@clutchup.demo");
            console.log(`Contraseña del administrador demo: ${claveAdmin}`);
        } else {
            console.log(`Se reutiliza el administrador existente: ${administrador.email}`);
        }

        for (const datos of usuariosSeed) {
            const existente = await em.findOne(Usuario, {
                $or: [
                    { email: datos.email },
                    { nombreUsuario: datos.nombreUsuario },
                ],
            });

            if (existente) {
                usuarios.set(datos.clave, existente);
                console.log(`Ya existe usuario: ${datos.email}`);
                continue;
            }

            const hash = await bcrypt.hash(datos.contrasenia, 10);
            const usuario = em.create(Usuario, {
                nombre: datos.nombre,
                apellido: datos.apellido,
                email: datos.email,
                nombreUsuario: datos.nombreUsuario,
                contrasenia: hash,
                pais: datos.pais,
                rol: "user",
            });
            em.persist(usuario);
            usuarios.set(datos.clave, usuario);
            console.log(`Creado usuario: ${datos.email}`);
        }
        await em.flush();

        // 6. Equipos. Cada equipo queda con un capitán y cuatro miembros adicionales.
        for (const datos of equiposSeed) {
            const existente = await em.findOne(Equipo, { nombre: datos.nombre });
            if (existente) {
                console.log(`Ya existe equipo: ${datos.nombre}`);
                continue;
            }

            const capitan = usuarios.get(datos.capitan);
            if (!capitan) throw new Error(`No se encontró el capitán ${datos.capitan}`);

            const equipo = em.create(Equipo, {
                nombre: datos.nombre,
                descripcion: datos.descripcion,
                capitan,
            });

            for (const claveJugador of datos.jugadores) {
                const jugador = usuarios.get(claveJugador);
                if (!jugador) throw new Error(`No se encontró el jugador ${claveJugador}`);
                equipo.jugadores.add(jugador);
            }

            em.persist(equipo);
            console.log(`Creado equipo: ${datos.nombre}`);
        }
        await em.flush();

        // 7. Torneos e inscripción asociada. Cada torneo se crea solo si no existe.
        for (const datos of torneosSeed) {
            const existente = await em.findOne(Torneo, { nombre: datos.nombre });
            if (existente) {
                console.log(`Ya existe torneo: ${datos.nombre}`);
                continue;
            }

            const tipoDeTorneo = tiposTorneo.get(datos.tipoDeTorneo);
            const juego = juegos.get(datos.juego);
            const plataforma = plataformas.get(datos.plataforma);

            if (!tipoDeTorneo) throw new Error(`No existe el tipo de torneo ${datos.tipoDeTorneo}`);
            if (!juego) throw new Error(`No existe el juego ${datos.juego}`);
            if (!plataforma) throw new Error(`No existe la plataforma ${datos.plataforma}`);

            const fechaInicioIns = fechaRelativa(datos.inscripcionDesde, 0, 0);
            const fechaFinIns = fechaRelativa(datos.inscripcionHasta, 23, 59);
            const fechaInicio = fechaRelativa(datos.inicio, 10, 0);
            const fechaFin = fechaRelativa(datos.fin, 22, 0);
            const ahora = new Date();
            const inscripcionAbierta = ahora >= fechaInicioIns && ahora <= fechaFinIns;

            const torneo = em.create(Torneo, {
                nombre: datos.nombre,
                descripcionReglas: datos.descripcionReglas,
                cantJugadoresEquipo: datos.cantJugadoresEquipo,
                cantEquipos: datos.cantEquipos,
                cantJugadores: datos.cantJugadores,
                fechaInicio,
                fechaFin,
                fechaInicioIns,
                fechaFinIns,
                resultado: datos.resultado,
                region: datos.region,
                estado: datos.estado,
                tipoDeTorneo,
                juego,
                creador: administrador,
                plataforma,
                inscripcion: null as any, // Se asigna la inscripción inmediatamente después.
            });

            const inscripcion = em.create(Inscripcion, {
                estado: inscripcionAbierta ? "abierta" : "cerrada",
                fechaApertura: fechaInicioIns,
                fechaCierre: fechaFinIns,
                torneo,
            });

            // Torneo es el lado propietario de la relación OneToOne.
            torneo.inscripcion = inscripcion;
            em.persist(torneo);
            em.persist(inscripcion);
            console.log(`Creado torneo: ${datos.nombre} (${datos.estado})`);
        }

        await em.flush();

        console.log("\n=== Seed finalizado correctamente ===");
        console.log(`Tipos de juego: ${tiposDeJuegoSeed.length}`);
        console.log(`Plataformas: ${plataformasSeed.length}`);
        console.log(`Juegos: ${juegosSeed.length}`);
        console.log(`Usuarios jugadores: ${usuariosSeed.length}`);
        console.log(`Equipos: ${equiposSeed.length}`);
        console.log(`Torneos: ${torneosSeed.length}`);
        console.log("\nUsuarios de prueba:");
        console.log("  Email: lucia@clutchup.demo | Usuario: luciafn | Contraseña: ClutchUp123!");
        console.log("  Email: mateo@clutchup.demo | Usuario: mateog | Contraseña: ClutchUp123!");
        console.log("  Email: sofia@clutchup.demo | Usuario: sofiam | Contraseña: ClutchUp123!");
        console.log("  Email: tomas@clutchup.demo | Usuario: tomasr | Contraseña: ClutchUp123!");
        console.log("  Email: valentina@clutchup.demo | Usuario: valentinal | Contraseña: ClutchUp123!");
        console.log("  Email: bruno@clutchup.demo | Usuario: brunod | Contraseña: ClutchUp123!");
        console.log("  Email: diego@clutchup.demo | Usuario: diegoa | Contraseña: ClutchUp123!");
        console.log("\nLos torneos se calcularon desde la fecha actual de ejecución.");
    } catch (error: any) {
        console.error("\nError al cargar los datos de demostración:", error?.message ?? error);
        process.exitCode = 1;
    } finally {
        await orm.close(true);
    }
}

seed();
