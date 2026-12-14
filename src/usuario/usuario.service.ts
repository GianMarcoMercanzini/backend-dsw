import bcrypt from 'bcrypt';
import { UsuarioRepository } from './usuario.repository.js';
import { AppError } from '../shared/errors/AppError.js';

interface UsuarioCreateData {
  nombre: string;
  apellido: string;
  email: string;
  nombreUsuario: string;
  contrasenia: string;
  pais: string;
  rol?: string;
}

interface UsuarioUpdateData {
  nombre?: string;
  apellido?: string;
  email?: string;
  nombreUsuario?: string;
  contrasenia?: string;
  pais?: string;
  rol?: string;
  contraseniaActual?: string;
}

export class UsuarioService {
  private static readonly repository = new UsuarioRepository();

  static async createUser(userData: UsuarioCreateData) {
    await this.assertUniqueCredentials(userData.email, userData.nombreUsuario);
    const hashedPassword = await bcrypt.hash(userData.contrasenia, 10);
    const usuario = await this.repository.create({
      ...userData,
      rol: 'user',
      contrasenia: hashedPassword,
    });

    const { contrasenia: _password, ...usuarioPublico } = usuario;
    return usuarioPublico;
  }

  static async updateUser(
    id: number,
    updateData: UsuarioUpdateData,
    actor: { actorId: number; actorRol: string },
  ) {
    const usuario = await this.repository.findById(id);
    if (!usuario) throw new AppError('Usuario no encontrado', 404);

    // Reglas de autorización del perfil: el rol solo lo modifica un admin y la
    // contraseña solo la modifica el propio usuario autenticado.
    const esPropioUsuario = actor.actorId === id;
    const { contraseniaActual, ...datosUsuario } = updateData;

    if (datosUsuario.rol !== undefined && actor.actorRol !== 'admin') {
      // Mantiene el comportamiento previo: ignorar el rol que intente enviar un usuario común.
      delete datosUsuario.rol;
    }
    if (datosUsuario.contrasenia && !esPropioUsuario) {
      throw new AppError('Solo el propio usuario puede cambiar su contraseña', 403);
    }

    if (datosUsuario.contrasenia && esPropioUsuario) {
      if (!contraseniaActual) {
        throw new AppError('Debés ingresar tu contraseña actual para cambiarla', 400);
      }
      const coincide = await bcrypt.compare(contraseniaActual, usuario.contrasenia);
      if (!coincide) throw new AppError('La contraseña actual es incorrecta', 400);
    }

    if (datosUsuario.email) {
      const existingEmail = await this.repository.findByEmailExcludingId(datosUsuario.email, id);
      if (existingEmail) throw new Error('El email ya está registrado');
    }

    if (datosUsuario.nombreUsuario) {
      const existingUsername = await this.repository.findByUsernameExcludingId(datosUsuario.nombreUsuario, id);
      if (existingUsername) throw new Error('El nombre de usuario ya está en uso');
    }

    if (datosUsuario.contrasenia) {
      datosUsuario.contrasenia = await bcrypt.hash(datosUsuario.contrasenia, 10);
    }

    const usuarioActualizado = await this.repository.update(id, datosUsuario);
    if (!usuarioActualizado) throw new AppError('Usuario no encontrado', 404);
    const { contrasenia: _password, ...usuarioPublico } = usuarioActualizado;
    return usuarioPublico;
  }

  static async login(identifier: string, contrasenia: string) {
    const usuario = await this.repository.findByIdentifier(identifier);
    if (!usuario) throw new Error('Usuario no encontrado');

    const passwordValida = await bcrypt.compare(contrasenia, usuario.contrasenia);
    if (!passwordValida) throw new Error('Contraseña incorrecta');

    const { contrasenia: _password, ...usuarioPublico } = usuario;
    return usuarioPublico;
  }

  static async findOne(id: number) {
    const usuario = await this.repository.findById(id);
    if (!usuario) return null;
    const { contrasenia: _password, ...usuarioPublico } = usuario;
    return usuarioPublico;
  }

  static async findAll() {
    const usuarios = await this.repository.findAll();
    return usuarios.map(({ contrasenia: _password, ...usuarioPublico }) => usuarioPublico);
  }

  static async deleteUser(id: number, actorId?: number) {
    if (actorId !== undefined && actorId === id) {
      throw new AppError('No puedes eliminarte a ti mismo', 400);
    }
    return this.repository.transaction(async (repository) => {
      const usuario = await repository.findByIdWithTeams(id);
      if (!usuario) throw new AppError('Usuario no encontrado', 404);

      if (usuario.rol === 'admin') {
        const adminCount = await repository.countAdmins();
        if (adminCount <= 1) {
          throw new AppError('No se puede eliminar el único administrador del sistema', 409);
        }
      }

      const equiposCapitan = await repository.findTeamsByCaptain(usuario.id);
      const reasignaciones: string[] = [];
      const equiposEliminados: string[] = [];

      for (const equipo of equiposCapitan) {
        equipo.jugadores.remove(usuario);
        const otrosMiembros = equipo.jugadores.getItems().filter((jugador) => jugador.id !== usuario.id);

        if (otrosMiembros.length > 0) {
          const siguienteCapitan = otrosMiembros[0];
          equipo.capitan = siguienteCapitan;
          equipo.jugadores.remove(siguienteCapitan);
          const nuevoCapitan = siguienteCapitan.nombreUsuario ?? siguienteCapitan.nombre;
          reasignaciones.push(`el capitán del equipo ${equipo.nombre} ahora es ${nuevoCapitan}`);
        } else {
          const cantidadInscripciones = await repository.countTeamRegistrations(equipo.id);
          if (cantidadInscripciones > 0) {
            throw new AppError(
              `No se puede eliminar el usuario porque es el único integrante del equipo "${equipo.nombre}" y el equipo está inscrito en un torneo`,
              409,
            );
          }
          repository.removeTeam(equipo);
          equiposEliminados.push(equipo.nombre);
        }
      }

      const equiposMiembro = await repository.findTeamsByMember(usuario.id);
      for (const equipo of equiposMiembro) equipo.jugadores.remove(usuario);

      repository.removeUser(usuario);
      await repository.flush();

      const partes: string[] = [];
      if (reasignaciones.length > 0) partes.push(reasignaciones.join(' y '));
      if (equiposEliminados.length > 0) {
        partes.push(`Equipo/s ${equiposEliminados.join(', ')} eliminado con éxito`);
      }
      const mensaje = partes.length > 0
        ? `Usuario ${usuario.nombreUsuario} eliminado con éxito. ${partes.join('. ')}`
        : `Usuario ${usuario.nombreUsuario} eliminado con éxito.`;

      return { message: mensaje };
    });
  }

  static async createAdmin(adminData: UsuarioCreateData) {
    await this.assertUniqueCredentials(adminData.email, adminData.nombreUsuario);
    const hashedPassword = await bcrypt.hash(adminData.contrasenia, 10);
    const admin = await this.repository.create({
      ...adminData,
      contrasenia: hashedPassword,
      rol: 'admin',
    });

    const { contrasenia: _password, ...adminPublico } = admin;
    return adminPublico;
  }

  static obtenerUsuariosSinEquipo() {
    return this.repository.findUsersWithoutTeam();
  }

  static async getUsuariosAdmin() {
    const usuarios = await this.repository.findForAdmin();
    return usuarios.map((usuario) => {
      const equiposCapitanItems = usuario.equiposCapitan?.getItems() ?? [];
      const equiposSinOtrosMiembros = equiposCapitanItems
        .filter((equipo) => equipo.jugadores.getItems().every((jugador) => jugador.id === usuario.id))
        .map((equipo) => equipo.nombre);

      return {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        nombreUsuario: usuario.nombreUsuario,
        pais: usuario.pais,
        rol: usuario.rol,
        equiposMiembro: usuario.equipos?.getItems().map((equipo) => equipo.nombre) ?? [],
        equiposCapitan: equiposCapitanItems.map((equipo) => equipo.nombre),
        equiposSinOtrosMiembros,
        torneosCreados: usuario.torneosCreados?.getItems().map((torneo) => torneo.nombre) ?? [],
      };
    });
  }

  private static async assertUniqueCredentials(email: string, nombreUsuario: string): Promise<void> {
    if (await this.repository.findByEmail(email)) throw new Error('El email ya está registrado');
    if (await this.repository.findByUsername(nombreUsuario)) throw new Error('El nombre de usuario ya está en uso');
  }
}
