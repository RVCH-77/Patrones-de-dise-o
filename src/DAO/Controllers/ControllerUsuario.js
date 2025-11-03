import { Router } from "express";
import * as UsuarioDAO from "../Dao/UsuarioDao.js";
import UsrPublicoExternoViewModel from "../../viewmodel/UsrPublicoExternoViewModel.cjs";
import UsrInsertExternoViewModel from "../../viewmodel/UsrInsertExternoViewModel.cjs";
const router = Router();

// Listar todos los usuarios - GET /usuarios
router.get("/", async (req, res) => {
  try {
    const usuarios = await UsuarioDAO.listarUsuarios();
    res.json(usuarios);
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Insertar nuevo usuario - POST /usuarios
router.post("/", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username y password son requeridos' });
    }
    
    const id = await UsuarioDAO.insertarUsuario(username, password, email);
    res.status(201).json({ mensaje: "Usuario creado exitosamente", id });
  } catch (error) {
    console.error('Error al insertar usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
});

// Insertar un nuevo usario POST / public   viewmodel UsrInsertExternoViewModel
router.post("/publico", async (req, res) => {
  try {
    const { username, email, password, passwordConfirmacion } = req.body;
    
    // Crear ViewModel para validación y procesamiento
    const usrInsert = new UsrInsertExternoViewModel(username, password, passwordConfirmacion);
    
    // Validar campos requeridos
    if (!usrInsert.validarCampos()) {
      return res.status(400).json({ error: 'Todos los campos son requeridos (username, password, passwordConfirmacion)' });
    }
    
    // Validar que las contraseñas coincidan
    if (!usrInsert.validarPasswords()) {
      return res.status(400).json({ error: 'Las contraseñas no coinciden' });
    }
    
    // Obtener datos limpios para insertar desde el ViewModel
    const datosUsuario = usrInsert.getDatosParaInsertar();
    
    // Llamar al método DAO para insertar (email puede ser null si no se proporciona)
    const id = await UsuarioDAO.insertarUsuario(datosUsuario.usuario, datosUsuario.password, email || null);
    
    res.status(201).json({ mensaje: "Usuario creado exitosamente", id });
  } catch (error) {
    console.error('Error al insertar usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
});


// Obtener usuario por ID - GET /usuarios/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await UsuarioDAO.getUserId(id);
    
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuario);
  } catch (error) {
    console.error('Error al obtener usuario por ID:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Implemetando view model
// Obtener usuario por ID - GET /usuarios/publico/:id
router.get("/publico/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await UsuarioDAO.getUserId(id);
    
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const usrp = new UsrPublicoExternoViewModel(usuario);
    
    res.json(usrp);
  } catch (error) {
    console.error('Error al obtener usuario por ID:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Buscar usuario por username - GET /usuarios/search/:username
router.get("/search/:username", async (req, res) => {
  try {
    const { username } = req.params;
    const usuarios = await UsuarioDAO.searchUsername(username);
    res.json(usuarios);
  } catch (error) {
    console.error('Error al buscar usuario:', error);
    res.status(500).json({ error: 'Error al buscar usuario' });
  }
});

// Actualizar usuario completo - PUT /usuarios/:id
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { usuario, contrasena, email } = req.body;
    
    console.log('Datos recibidos para actualizar:', { id, usuario, contrasena: contrasena ? '***' : undefined, email });
    
    if (!usuario && !contrasena && !email) {
      return res.status(400).json({ error: 'Se requiere al menos un campo para actualizar' });
    }
    
    const resultado = await UsuarioDAO.updateUsuario(id, usuario, contrasena, email);
    
    if (resultado === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json({ mensaje: "Usuario actualizado exitosamente", filasAfectadas: resultado });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario', detalle: error.message });
  }
});

// Actualizar solo username - PUT /usuarios/:id/username
router.put("/:id/username", async (req, res) => {
  try {
    const { id } = req.params;
    const { usuario } = req.body;
    
    if (!usuario) {
      return res.status(400).json({ error: 'El campo usuario es requerido' });
    }
    
    const resultado = await UsuarioDAO.updateUsername(id, usuario);
    
    if (resultado === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json({ mensaje: "Username actualizado exitosamente", filasAfectadas: resultado });
  } catch (error) {
    console.error('Error al actualizar username:', error);
    res.status(500).json({ error: 'Error al actualizar username' });
  }
});

export default router;