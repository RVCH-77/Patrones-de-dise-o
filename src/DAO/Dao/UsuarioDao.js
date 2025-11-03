
import db from '../DB/db.js';

// lista de usuarios 

export async function listarUsuarios() {
  const [rows] = await db.query('SELECT * FROM usuario');
  return rows;
}

// Obtener por id 

export async function getUserId(id_usuario) {
    const [rows] = await db.query('SELECT * FROM usuario WHERE id_usuario = ?', [id_usuario]);
    return rows[0]; // Devolver el primer (y único) resultado o undefined si no se encuentra
}


// Buscar por usuario

export async function searchUsername(usuario){
    const [username] = await db.query('SELECT * FROM usuario WHERE usuario = ?', [usuario]);
    return username;
}

// Insertar usuario 

export async function insertarUsuario(usuario, contrasena, email) {
    const sql = 'INSERT INTO usuario (usuario, contrasena, email) VALUES (?, ?, ?)';
    const [result] = await db.execute(sql, [usuario, contrasena, email || null]);
    return result.insertId;
}

// actualizar usuario - versión básica

export async function updateUsuario(id_usuario, usuario, contrasena, email) {
    try {
        console.log('updateUsuario llamado con:', { id_usuario, usuario, contrasena: contrasena ? '***' : undefined, email });
        
        // Construir la consulta dinámicamente según los campos proporcionados
        let campos = [];
        let valores = [];
        
        if (usuario) {
            campos.push('usuario = ?');
            valores.push(usuario);
        }
        
        if (contrasena) {
            campos.push('contrasena = ?');
            valores.push(contrasena);
        }
        
        if (email) {
            campos.push('email = ?');
            valores.push(email);
        }
        
        if (campos.length === 0) {
            throw new Error('No hay campos para actualizar');
        }
        
        valores.push(id_usuario);
        const sql = `UPDATE usuario SET ${campos.join(', ')} WHERE id_usuario = ?`;
        console.log('SQL generado:', sql);
        console.log('Valores:', valores);
        
        const [result] = await db.execute(sql, valores);
        console.log('Resultado de la actualización:', result);
        return result.affectedRows;
    } catch (error) {
        console.error('Error en updateUsuario:', error);
        throw error;
    }
}

// actualizar solo el nombre de usuario - versión más específica

export async function updateUsername(id_usuario, usuario) {
    const sql = 'UPDATE usuario SET usuario = ? WHERE id_usuario = ?';
    const [result] = await db.execute(sql, [usuario, id_usuario]);
    return result.affectedRows;
}



