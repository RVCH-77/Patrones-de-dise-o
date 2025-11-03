const db = require('../DB/db.cjs');
const { User } = require('./User.cjs');

/**
 * UserDatabaseRepository - Repositorio para MVVM que se conecta directamente a MySQL
 * Maneja todas las operaciones de datos a través de la base de datos
 */
class UserDatabaseRepository {
    constructor() {
        // No necesita configuración adicional, usa la conexión de db.js
    }

    /**
     * Obtener todos los usuarios
     */
    async getAll() {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario ORDER BY id_usuario DESC';
            const [rows] = await db.query(sql);
            return rows.map(row => User.fromJSON({
                ...row,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Error getting all users:', error);
            throw error;
        }
    }

    /**
     * Obtener usuario por ID
     */
    async getById(id) {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario WHERE id_usuario = ?';
            const [rows] = await db.query(sql, [id]);
            
            if (rows.length === 0) {
                return null;
            }
            
            return User.fromJSON({
                ...rows[0],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error getting user by id:', error);
            throw error;
        }
    }

    /**
     * Crear nuevo usuario
     */
    async create(userData) {
        try {
            const sql = 'INSERT INTO usuario (usuario, email, contrasena) VALUES (?, ?, ?)';
            const [result] = await db.query(sql, [userData.username, userData.email, userData.password]);
            
            // Obtener el usuario recién creado
            return await this.getById(result.insertId);
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    /**
     * Actualizar usuario
     */
    async update(id, userData) {
        try {
            const sql = 'UPDATE usuario SET usuario = ?, email = ?, contrasena = ? WHERE id_usuario = ?';
            await db.query(sql, [userData.username, userData.email, userData.password, id]);
            
            return await this.getById(id);
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }

    /**
     * Eliminar usuario
     */
    async delete(id) {
        try {
            const sql = 'DELETE FROM usuario WHERE id_usuario = ?';
            const [result] = await db.query(sql, [id]);
            
            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }

    /**
     * Buscar usuarios
     */
    async search(query) {
        try {
            const sql = 'SELECT id_usuario as id, usuario as username, email, contrasena as password FROM usuario WHERE usuario LIKE ? OR email LIKE ?';
            const searchTerm = `%${query}%`;
            const [rows] = await db.query(sql, [searchTerm, searchTerm]);
            
            return rows.map(row => User.fromJSON({
                ...row,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    }

    /**
     * Verificar si existe usuario por username
     */
    async existsByUsername(username) {
        try {
            const sql = 'SELECT COUNT(*) as count FROM usuario WHERE usuario = ?';
            const [rows] = await db.query(sql, [username]);
            
            return rows[0].count > 0;
        } catch (error) {
            console.error('Error checking username existence:', error);
            throw error;
        }
    }

    /**
     * Verificar si existe usuario por email
     */
    async existsByEmail(email) {
        try {
            const sql = 'SELECT COUNT(*) as count FROM usuario WHERE email = ?';
            const [rows] = await db.query(sql, [email]);
            
            return rows[0].count > 0;
        } catch (error) {
            console.error('Error checking email existence:', error);
            throw error;
        }
    }

    /**
     * Obtener conteo de usuarios
     */
    async getCount() {
        try {
            const sql = 'SELECT COUNT(*) as count FROM usuario';
            const [rows] = await db.query(sql);
            
            return rows[0].count;
        } catch (error) {
            console.error('Error getting user count:', error);
            throw error;
        }
    }
}

module.exports = UserDatabaseRepository;