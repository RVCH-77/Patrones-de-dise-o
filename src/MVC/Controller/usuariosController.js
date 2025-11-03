import { Router } from 'express';
import { listarUsuarios, insertarUsuario } from '../Model/Usuarios.js';

const router = Router();

router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await listarUsuarios();
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ error: 'Error al listar usuarios' });
  }
});

router.post('/usuarios', async (req, res) => {
  try {
    const { usuario, contrasena, email } = req.body;
    if (!usuario || !contrasena) {
      return res.status(400).json({ error: 'usuario y contrasena son requeridos' });
    }
    const id = await insertarUsuario(usuario, contrasena, email);
    res.status(201).json({ id_usuario: id, usuario, email });
  } catch (err) {
    res.status(500).json({ error: 'Error al insertar usuario' });
  }
});

export default router;