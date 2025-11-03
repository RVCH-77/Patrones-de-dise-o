import db from '../../DAO/DB/db.js';

// Repositorio para operaciones de base de datos de usuarios
export class UserRepository {
    
    // Obtener todos los usuarios
    async getAllUsers(limit = null, offset = null) {
        let sql = 'SELECT * FROM usuario ORDER BY id_usuario DESC';
        const params = [];
        
        if (limit !== null) {  sql += ' LIMIT ?';  params.push(limit);
            
            if (offset !== null) {
                sql += ' OFFSET ?';
                params.push(offset);
            }
        }
        
        const [rows] = await db.query(sql, params);
        return rows;
    }
    
    // Obtener usuario por ID
    async getUserById(id) {
        const [rows] = await db.query('SELECT * FROM usuario WHERE id_usuario = ?', [id]);
        return rows[0] || null;
    }
    
    // Buscar usuarios por nombre de usuario
    async searchUsersByUsername(searchTerm, exactMatch = false) {
        let sql, params;
        
        if (exactMatch) {
            sql = 'SELECT * FROM usuario WHERE usuario = ?';
            params = [searchTerm];
        } else {
            sql = 'SELECT * FROM usuario WHERE usuario LIKE ?';
            params = [searchTerm];
        }
        
        const [rows] = await db.query(sql, params);
        return rows;
    }
    
    // Crear nuevo usuario
    async createUser(username, password, email) {
        const sql = 'INSERT INTO usuario (usuario, contrasena, email) VALUES (?, ?, ?)';
        const [result] = await db.execute(sql, [username, password, email || null]);
        return result.insertId;
    }
    
    // Actualizar usuario
    async updateUser(id, fields) {
        if (Object.keys(fields).length === 0) {
            throw new Error('No hay campos para actualizar');
        }
        
        const fieldNames = Object.keys(fields);
        const fieldValues = Object.values(fields);
        
        const setClause = fieldNames.map(field => `${field} = ?`).join(', ');
        const sql = `UPDATE usuario SET ${setClause} WHERE id_usuario = ?`;
        
        fieldValues.push(id);
        
        const [result] = await db.execute(sql, fieldValues);
        return result.affectedRows;
    }
    
    // Eliminar usuario
    async deleteUser(id) {
        const sql = 'DELETE FROM usuario WHERE id_usuario = ?';
        const [result] = await db.execute(sql, [id]);
        return result.affectedRows;
    }
    
    // Verificar si existe un usuario por username
    async existsByUsername(username) {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM usuario WHERE usuario = ?', [username]);
        return rows[0].count > 0;
    }
    
    // Verificar si existe un usuario por email
    async existsByEmail(email) {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM usuario WHERE email = ?', [email]);
        return rows[0].count > 0;
    }
    
    // Obtener el total de usuarios para estadísticas
    async getTotalUsersCount() {
        const [rows] = await db.query('SELECT COUNT(*) as total FROM usuario');
        return rows[0].total;
    }
}