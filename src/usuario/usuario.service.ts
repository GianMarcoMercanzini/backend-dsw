import { orm } from '../shared/db/orm.js';
import { Usuario } from './usuario.entity.js';
import { Equipo } from '../equipo/equipo.entity.js';
import { InscripcionIndividual } from '../inscripcion/inscripcionIndividual.entity.js';
import { InscripcionEquipo } from '../inscripcion/inscripcionEquipo.entity.js';
import { Torneo } from '../torneo/torneo.entity.js'; 
import bcrypt from 'bcrypt';

export class UsuarioService {
  
	// Para creación - todos los campos son requeridos
  static async createUser(userData: {
    nombre: string;
    apellido: string;
    email: string;
    nombreUsuario: string;
    contrasenia: string;
    pais: string;
    rol?: string;
  }) {
    const em = orm.em;

		// Forzar rol 'user' para registros normales
    const userDataWithRole = {
      ...userData,
      rol: 'user'
    };

    // Verificar si el email ya existe
    const existingUser = await em.findOne(Usuario, { email: userData.email });
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    // Verificar si el nombre de usuario ya existe
    const existingUsername = await em.findOne(Usuario, { nombreUsuario: userData.nombreUsuario });
    if (existingUsername) {
      throw new Error('El nombre de usuario ya está en uso');
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(userData.contrasenia, 10);

    // Crear el usuario con la contraseña hasheada
    const usuario = em.create(Usuario, {
      ...userDataWithRole,
      contrasenia: hashedPassword // Guardar la contraseña hasheada
    });
    
    await em.persistAndFlush(usuario);
    
    // Excluir contraseña en la respuesta
    const { contrasenia: _, ...usuarioPublico } = usuario;
    return usuarioPublico;
  }


	// Para actualización - campos parciales
  static async updateUser(id: number, updateData: {
    nombre?: string;
    apellido?: string;
    email?: string;
    nombreUsuario?: string;
    contrasenia?: string;
    pais?: string;
    rol?: string;
  }, opciones:{
    exigirContraseniaActual?: boolean;
    contraseniaActual?: string;
  }={}) {
    const em = orm.em;
    
		// Busca el usuario a modificar
    const usuario = await em.findOne(Usuario, { id });
    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }


    //Exige la contra actual para cambiarla
    if (updateData.contrasenia && opciones.exigirContraseniaActual){
      if(!opciones.contraseniaActual){
        throw new Error('Debés ingresar tu contraseña actual para cambiarla');
      }
      const coincide = await bcrypt.compare(opciones.contraseniaActual, usuario.contrasenia);
      if (!coincide){
        throw new Error('La contraseña actual es incorrecta');
      }
    }

		// Verificar si el nuevo email ya existe (excluyendo el usuario actual)
    if (updateData.email) {
      const existingEmail = await em.findOne(Usuario, { 
        email: updateData.email,
        id: { $ne: id }
      });
      if (existingEmail) {
        throw new Error('El email ya está registrado');
      }
    }

    // Verificar si el nuevo nombre de usuario ya existe (excluyendo el usuario actual)
    if (updateData.nombreUsuario) {
      const existingUsername = await em.findOne(Usuario, { 
        nombreUsuario: updateData.nombreUsuario,
        id: { $ne: id }
      });
      if (existingUsername) {
        throw new Error('El nombre de usuario ya está en uso');
      }
    }

    // Si se proporciona nueva contraseña, hashearla
    if (updateData.contrasenia) {
      updateData.contrasenia = await bcrypt.hash(updateData.contrasenia, 10);
    }

    // Actualizar solo los campos proporcionados
    em.assign(usuario, updateData);
    await em.flush();
    
    // Excluir contraseña en la respuesta
    const { contrasenia: _, ...usuarioPublico } = usuario;
    return usuarioPublico;
  }

	// Ingreso de usuario
  static async login(identifier: string, contrasenia: string) {
    const em = orm.em;
    
    // Buscar usuario por email o por nombre de usuario
    const usuario = await em.findOne(Usuario, {
        $or: [
            { email: identifier },
            { nombreUsuario: identifier }
        ]
    });
    
    if (!usuario) {
        throw new Error('Usuario no encontrado');
    }
    
    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(contrasenia, usuario.contrasenia);
    if (!isPasswordValid) {
        throw new Error('Contraseña incorrecta');
    }

		const { contrasenia: _, ...usuarioPublico } = usuario; //Excluye la contraseña, es decir, no la devuelve
    
    return usuarioPublico;
	}

  // Buscar usuario por ID
  static async findOne(id: number) {
    const em = orm.em;
    const usuario = await em.findOne(Usuario, { id });
    
    if (usuario) {
      const { contrasenia: _, ...usuarioPublico } = usuario;
      return usuarioPublico;
    }
    return null;
  }

  // Listar todos los usuarios
  static async findAll() {
    const em = orm.em;
    const usuarios = await em.find(Usuario, {});
    
    // Excluir contraseñas de todos los usuarios
    return usuarios.map(usuario => {
      const { contrasenia, ...usuarioPublico } = usuario;
      return usuarioPublico;
    });
  }

  // Eliminar usuario
  static async deleteUser(id: number) {
    const em = orm.em.fork();

    const usuario = await em.findOne(
      Usuario,
      { id },
      { populate: ['equipos'] }
    );
    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    // Verificar que no sea el último admin (seguridad)
    if (usuario.rol === 'admin') {
      const adminCount = await em.count(Usuario, { rol: 'admin' });
      if (adminCount <= 1) {
        throw new Error('No se puede eliminar el único administrador del sistema');
      }
    }

    // Buscar equipos donde este usuario es capitán
    const equiposCapitan = await em.find(
      Equipo,
      { capitan: usuario },
      { populate: ['jugadores', 'capitan'] }
    );

    const reasignaciones: string[] = [];
    const equiposEliminados: string[] = [];

    for (const equipo of equiposCapitan) {
      await equipo.jugadores.init();

      // Si el usuario eliminado también figuraba en jugadores, lo quitamos
      equipo.jugadores.remove(usuario);

      const otrosMiembros = equipo.jugadores
        .getItems()
        .filter((j) => j.id !== usuario.id);

      if (otrosMiembros.length > 0) {
        const siguienteCapitan = otrosMiembros[0];
        equipo.capitan = siguienteCapitan;
        equipo.jugadores.remove(siguienteCapitan);

        const nombreNuevoCapitan =
          siguienteCapitan.nombreUsuario ?? siguienteCapitan.nombre;

        reasignaciones.push(
          `el capitán del equipo ${equipo.nombre} ahora es ${nombreNuevoCapitan}`
        );
      } else {
        // Es el último miembro del equipo: se elimina el equipo
        const { InscripcionEquipo } = await import(
          '../inscripcion/inscripcionEquipo.entity.js'
        );
        const inscripciones = await em.count(InscripcionEquipo, { equipo: equipo.id });
        if (inscripciones > 0) {
          throw new Error(
            `No se puede eliminar el usuario porque es el único integrante del equipo "${equipo.nombre}" y el equipo está inscrito en un torneo`
          );
        }

        em.remove(equipo);
        equiposEliminados.push(equipo.nombre);
      }
    }

    // También quitarlo de cualquier otro equipo donde sea miembro normal
    const equiposMiembro = await em.find(
      Equipo,
      { jugadores: usuario },
      { populate: ['jugadores'] }
    );
    for (const eq of equiposMiembro) {
      eq.jugadores.remove(usuario);
    }

    // Eliminar inscripciones individuales del usuario para evitar error de FK
    await em.nativeDelete(InscripcionIndividual, { usuario: usuario.id });

    em.remove(usuario);
    await em.flush();

    const partes: string[] = [];
    if (reasignaciones.length > 0) {
      partes.push(reasignaciones.join(' y '));
    }
    if (equiposEliminados.length > 0) {
      partes.push(`Equipo/s ${equiposEliminados.join(', ')} eliminado con éxito`);
    }

    const mensaje =
      partes.length > 0
        ? `Usuario ${usuario.nombreUsuario} eliminado con éxito. ${partes.join('. ')}`
        : `Usuario ${usuario.nombreUsuario} eliminado con éxito.`;

    return { message: mensaje };
  }

  // Crear administrador (solo uso interno o por otro admin)
  static async createAdmin(adminData: {
    nombre: string;
    apellido: string;
    email: string;
    nombreUsuario: string;
    contrasenia: string;
    pais: string;
  }) {
    const em = orm.em;

    // Verificar si el email ya existe
    const existingUser = await em.findOne(Usuario, { email: adminData.email });
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    // Verificar si el nombre de usuario ya existe
    const existingUsername = await em.findOne(Usuario, { nombreUsuario: adminData.nombreUsuario });
    if (existingUsername) {
      throw new Error('El nombre de usuario ya está en uso');
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(adminData.contrasenia, 10);

    // Crear el usuario con rol 'admin'
    const admin = em.create(Usuario, {
      ...adminData,
      contrasenia: hashedPassword,
      rol: 'admin' // Rol específico para admin
    });
    
    await em.persistAndFlush(admin);
    
    // Excluir contraseña en la respuesta
    const { contrasenia: _, ...adminPublico } = admin;
    return adminPublico;
  }

  static async obtenerUsuariosSinEquipo() {
    const em = orm.em.fork();

    const qb = em.createQueryBuilder(Usuario, 'u');
    qb.select(['u.id', 'u.nombre'])
      .leftJoin('u.equipos', 'e')
      .where('e.id is null');

    return await qb.getResultList();
  }

   // Lista detallada de usuarios (solo admin)
static async getUsuariosAdmin() {
  const em = orm.em.fork();

  const usuarios = await em.find(
    Usuario,
    {},
    {
      populate: [
        'equipos',
        'equiposCapitan',
        'equiposCapitan.jugadores',
        'torneosCreados',
        'inscripciones',
      ],
      orderBy: { nombre: 'ASC' },
    }
  );

  return usuarios.map((u) => {
    const equiposCapitanItems = u.equiposCapitan?.getItems() ?? [];
    const equiposSinOtrosMiembros = equiposCapitanItems
      .filter((e) =>
        e.jugadores.getItems().every((j) => j.id === u.id)
      )
      .map((e) => e.nombre);

    const cantidadInscripciones = u.inscripciones?.getItems().length ?? 0;

    return {
      id: u.id,
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      nombreUsuario: u.nombreUsuario,
      pais: u.pais,
      rol: u.rol,
      equiposMiembro: u.equipos?.getItems().map((e) => e.nombre) ?? [],
      equiposCapitan: equiposCapitanItems.map((e) => e.nombre),
      equiposSinOtrosMiembros,
      torneosCreados: u.torneosCreados?.getItems().map((t) => t.nombre) ?? [],
      cantidadInscripciones,
      tieneInscripciones: cantidadInscripciones > 0,
    };
  });
}
}