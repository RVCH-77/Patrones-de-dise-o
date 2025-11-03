import db from '../../Login/DB/db.js';

export async function listarUsuarios() {
  const sql = 'SELECT id_usuario, usuario, email FROM usuario ORDER BY id_usuario DESC';
  const [rows] = await db.query(sql);
  return rows;
}

export async function insertarUsuario(usuario, contrasena, email) {
  const sql = 'INSERT INTO usuario (usuario, contrasena, email) VALUES (?, ?, ?)';
  const [result] = await db.execute(sql, [usuario, contrasena, email || null]);
  return result.insertId;
}