import Usuario from '../Model/Usuario.js';
import db from '../DB/db.js';
import dbArqui2 from '../DB/db_arqui2.js'

/**
 * UsuarioPresentador - Contiene toda la lógica de negocio para el manejo de usuarios
 * Actúa como intermediario entre la Vista y el Modelo en el patrón MVP
 * Implementación completamente independiente sin dependencias de otros patrones
 */
class UsuarioPresentador {
    constructor() {
        this.usuarios = [];
        this.usuarioActual = null;
    }

    /**
     * Obtener todos los usuarios del sistema
     * @returns {Promise<Usuario[]>} Lista de usuarios
     */
    async obtenerTodosLosUsuarios() {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario ORDER BY id_usuario DESC';
            const [rows] = await db.query(sql);
            
            this.usuarios = rows.map(row => Usuario.crearDesdeBD(row));
            return this.usuarios;
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            throw new Error('No se pudieron cargar los usuarios');
        }
    }

    /**
     * Obtener todos los usuarios del sistema
     * @returns {Promise<Usuario[]>} Lista de usuarios
     */
    async obtenerTodosLosUsuariosArqui2() {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario ORDER BY id_usuario DESC';
            const [rows] = await dbArqui2.query(sql);
            return rows.map(row => Usuario.crearDesdeBD(row));
        } catch (error) {
            console.error('Error al obtener usuarios desde arqui2:', error);
            throw new Error('No se pudieron cargar los usuarios de arqui2');
        }
    }

    /**
     * Obtener un usuario por su ID
     * @param {number} id - ID del usuario
     * @returns {Promise<Usuario|null>} Usuario encontrado o null
     */
    async obtenerUsuarioPorId(id) {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario WHERE id_usuario = ?';
            const [rows] = await db.query(sql, [id]);
            
            if (rows.length === 0) {
                return null;
            }
            
            const usuario = Usuario.crearDesdeBD(rows[0]);
            this.usuarioActual = usuario;
            return usuario;
        } catch (error) {
            console.error('Error al obtener usuario por ID:', error);
            throw new Error('No se pudo obtener el usuario');
        }
    }

    /**
     * Buscar usuario por username
     * @param {string} username - Nombre de usuario a buscar
     * @returns {Promise<Usuario|null>} Usuario encontrado o null
     */
    async buscarUsuarioPorUsername(username) {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario WHERE usuario = ?';
            const [rows] = await db.query(sql, [username]);
            
            if (rows.length === 0) {
                return null;
            }
            
            return Usuario.crearDesdeBD(rows[0]);
        } catch (error) {
            console.error('Error al buscar usuario por username:', error);
            throw new Error('Error al buscar el usuario');
        }
    }

    /**
     * Crear un nuevo usuario público con validaciones propias del MVP
     * @param {Object} datosFormulario - Datos del formulario {username, email, password, passwordConfirmacion}
     * @returns {Promise<{success: boolean, usuario: Usuario, id: number}>}
     */
    async crearUsuarioPublico(datosFormulario) {
        try {
            const { username, email, password } = datosFormulario;

            // Validaciones propias del MVP
            if (!username || !password || username.trim() === '' || password.trim() === '') {
                throw new Error('Todos los campos son requeridos (username, password)');
            }

            if (!this._validarFormatoUsername(username)) {
                throw new Error('El username debe tener al menos 3 caracteres y solo contener letras, números y guiones bajos');
            }

            // Verificar que el username no exista
            if (await this._existeUsername(username)) {
                throw new Error('El username ya existe');
            }

            // Crear modelo Usuario
            const usuario = new Usuario(
                null,
                username.trim(),
                email ? email.trim() : null,
                password
            );

            // Validar el modelo
            if (!usuario.esValido()) {
                throw new Error('Los datos del usuario no son válidos');
            }

            // Insertar en base de datos principal
            const sql = 'INSERT INTO usuario (usuario, email, contrasena) VALUES (?, ?, ?)';
            const [result] = await db.query(sql, [usuario.username, usuario.email, usuario.password]);
            usuario.id = result.insertId;
            this.usuarioActual = usuario;

            // Intentar insertar también en base de datos secundaria (arqui2)
            let insercionSecundaria = { success: false, id: null, error: null };
            try {
                const [result2] = await dbArqui2.query(sql, [usuario.username, usuario.email, usuario.password]);
                insercionSecundaria = { success: true, id: result2.insertId };
            } catch (e) {
                console.warn('Inserción en BD secundaria (arqui2) falló:', e.message);
                insercionSecundaria.error = e.message;
            }

            return {
                success: true,
                usuario: usuario,
                id: result.insertId,
                mensaje: "Usuario creado exitosamente",
                detalles: {
                    principal: { success: true, id: result.insertId },
                    arqui2: insercionSecundaria
                }
            };
        } catch (error) {
            console.error('Error al crear usuario público:', error);
            return {
                success: false,
                error: error.message || 'Error al crear usuario'
            };
        }
    }

    /**
     * Actualizar datos de un usuario
     * @param {number} id - ID del usuario
     * @param {Object} nuevosDatos - Nuevos datos del usuario
     * @returns {Promise<{success: boolean, usuario: Usuario}>}
     */
    async actualizarUsuario(id, nuevosDatos) {
        try {
            // Obtener usuario actual
            const usuarioExistente = await this.obtenerUsuarioPorId(id);
            if (!usuarioExistente) {
                throw new Error('Usuario no encontrado');
            }

            // Validar nuevos datos
            if (nuevosDatos.username && !this._validarFormatoUsername(nuevosDatos.username)) {
                throw new Error('El username debe tener al menos 3 caracteres y solo contener letras, números y guiones bajos');
            }

            // Verificar que el nuevo username no exista (si se está cambiando)
            if (nuevosDatos.username && nuevosDatos.username !== usuarioExistente.username) {
                if (await this._existeUsername(nuevosDatos.username)) {
                    throw new Error('El username ya existe');
                }
            }

            // Actualizar datos en el modelo
            usuarioExistente.actualizarDatos(nuevosDatos.username, nuevosDatos.email);
            if (nuevosDatos.password) {
                usuarioExistente.password = nuevosDatos.password;
            }

            // Actualizar en base de datos
            const sql = 'UPDATE usuario SET usuario = ?, email = ?, contrasena = ? WHERE id_usuario = ?';
            await db.query(sql, [usuarioExistente.username, usuarioExistente.email, usuarioExistente.password, id]);

            this.usuarioActual = usuarioExistente;

            return {
                success: true,
                usuario: usuarioExistente,
                mensaje: "Usuario actualizado exitosamente"
            };
        } catch (error) {
            console.error('Error al actualizar usuario:', error);
            return {
                success: false,
                error: error.message || 'Error al actualizar usuario'
            };
        }
    }

    /**
     * Actualizar solo el username de un usuario
     * @param {number} id - ID del usuario
     * @param {string} nuevoUsername - Nuevo nombre de usuario
     * @returns {Promise<{success: boolean, usuario: Usuario}>}
     */
    async actualizarUsername(id, nuevoUsername) {
        try {
            if (!nuevoUsername || nuevoUsername.trim() === '') {
                throw new Error('El nuevo username es requerido');
            }

            if (!this._validarFormatoUsername(nuevoUsername)) {
                throw new Error('El username debe tener al menos 3 caracteres y solo contener letras, números y guiones bajos');
            }

            // Obtener usuario actual
            const usuarioExistente = await this.obtenerUsuarioPorId(id);
            if (!usuarioExistente) {
                throw new Error('Usuario no encontrado');
            }

            // Verificar que el nuevo username no exista
            if (await this._existeUsername(nuevoUsername.trim())) {
                throw new Error('El username ya existe');
            }

            // Actualizar username en el modelo
            usuarioExistente.username = nuevoUsername.trim();

            // Actualizar en base de datos
            const sql = 'UPDATE usuario SET usuario = ? WHERE id_usuario = ?';
            await db.query(sql, [usuarioExistente.username, id]);

            this.usuarioActual = usuarioExistente;

            return {
                success: true,
                usuario: usuarioExistente,
                mensaje: "Username actualizado exitosamente"
            };
        } catch (error) {
            console.error('Error al actualizar username:', error);
            return {
                success: false,
                error: error.message || 'Error al actualizar username'
            };
        }
    }

    /**
     * Obtener el usuario actual cargado en el presentador
     * @returns {Usuario|null} Usuario actual o null
     */
    getUsuarioActual() {
        return this.usuarioActual;
    }

    /**
     * Limpiar el usuario actual
     */
    limpiarUsuarioActual() {
        this.usuarioActual = null;
    }

    /**
     * Obtener información básica de todos los usuarios (sin passwords)
     * @returns {Promise<Object[]>} Lista de información básica de usuarios
     */
    async obtenerInfoBasicaUsuarios() {
        try {
            const usuarios = await this.obtenerTodosLosUsuarios();
            return usuarios.map(usuario => usuario.getInfoBasica());
        } catch (error) {
            console.error('Error al obtener información básica:', error);
            throw new Error('No se pudo obtener la información de usuarios');
        }
    }

    // ==================== MÉTODOS PRIVADOS DE VALIDACIÓN ====================

 
    /**
     * Validar formato de username
     * @private
     */
    _validarFormatoUsername(username) {
        if (!username || username.length < 3) return false;
        const regex = /^[a-zA-Z0-9_]+$/;
        return regex.test(username);
    }

    /**
     * Verificar si un username ya existe
     * @private
     */
    async _existeUsername(username) {
        try {
            const sql = 'SELECT COUNT(*) as count FROM usuario WHERE usuario = ?';
            const [rows] = await db.query(sql, [username]);
            return rows[0].count > 0;
        } catch (error) {
            console.error('Error al verificar username:', error);
            return false;
        }
    }
    async obtenerUsuariosDeAmbasBases() {
        try {
            const principal = await this.obtenerTodosLosUsuarios();
            const arqui2 = await this.obtenerTodosLosUsuariosArqui2();
            return { principal, arqui2 };
        } catch (error) {
            console.error('Error al obtener usuarios de ambas bases:', error);
            throw new Error('No se pudo obtener usuarios de ambas bases');
        }
    }
}

export default UsuarioPresentador;