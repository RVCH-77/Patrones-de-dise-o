import db from '../DB/db.js';

export const buscarPorUsuario = async (username, callback) => {
  try {
    const sql = 'SELECT id_usuario, usuario, contrasena, email FROM usuario WHERE usuario = ? LIMIT 1';
    const [rows] = await db.query(sql, [username]);
    callback(null, rows[0]);
  } catch (err) {
    callback(err);
  }
};