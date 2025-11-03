import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { buscarPorUsuario } from '../Model/Usuario.js';
import dotenv from 'dotenv'; 
dotenv.config();

export const login = (req, res) => {
  const { username, password } = req.body;

  buscarPorUsuario(username, (err, usuario) => {
    if (err) return res.status(500).json({ error: 'Error interno del servidor' });
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    // porque  en BD está texto plano (contrasena), compara directo; si está hasheada, usa bcrypt
    let passwordValida = false;
    if (usuario.contrasena) {
      // inseguro en producción; idealmente usa hashes
      passwordValida = String(password) === String(usuario.contrasena);
    } else {
      passwordValida = bcrypt.compareSync(password, usuario.password_hash || usuario.password);
    }
    if (!passwordValida) return res.status(401).json({ error: 'Contraseña incorrecta' });

    const token = jwt.sign({ id: usuario.id_usuario || usuario.id, username: usuario.usuario || usuario.username }, process.env.JWT_SECRET, {
      expiresIn: '1h', 
    });

    res.json({ mensaje: 'Inicio de sesión exitoso', token });
  });
};
