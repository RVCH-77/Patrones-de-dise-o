import express from 'express';
import UsuarioPresentador from '../Presenter/UsuarioPresentador.js';

const router = express.Router();
const usuarioPresentador = new UsuarioPresentador();

// GET /api/mvp/usuarios - Obtener todos los usuarios
router.get('/usuarios', async (req, res) => {
    try {
        const usuarios = await usuarioPresentador.obtenerTodosLosUsuarios();
        res.json({
            success: true,
            data: usuarios
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuarios',
            error: error.message
        });
    }
});

// GET /api/mvp/usuarios/arqui2 - Obtener todos los usuarios desde BD secundaria arqui2
router.get('/usuarios/arqui2', async (req, res) => {
    try {
        const usuariosArqui2 = await usuarioPresentador.obtenerTodosLosUsuariosArqui2();
        res.json({ success: true, data: usuariosArqui2 });
    } catch (error) {
        console.error('Error al obtener usuarios desde arqui2:', error);
        res.status(500).json({ success: false, message: 'Error al obtener usuarios desde arqui2', error: error.message });
    }
});

// GET /api/mvp/usuarios/sources - Obtener usuarios de ambas bases (principal y arqui2)
router.get('/usuarios/sources', async (req, res) => {
    try {
        const ambos = await usuarioPresentador.obtenerUsuariosDeAmbasBases();
        res.json({
            success: true,
            data: ambos
        });
    } catch (error) {
        console.error('Error al obtener usuarios de ambas bases:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuarios de ambas bases',
            error: error.message
        });
    }
});

// GET /api/mvp/usuarios/:id - Obtener usuario por ID
router.get('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await usuarioPresentador.obtenerUsuarioPorId(parseInt(id));
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: usuario
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuario',
            error: error.message
        });
    }
});

// GET /api/mvp/usuarios/sources - Obtener usuarios de ambas bases (principal y arqui2)
router.get('/usuarios/sources', async (req, res) => {
    try {
        const ambos = await usuarioPresentador.obtenerUsuariosDeAmbasBases();
        res.json({ success: true, data: ambos });
    } catch (error) {
        console.error('Error al obtener usuarios de ambas bases:', error);
        res.status(500).json({ success: false, message: 'Error al obtener usuarios de ambas bases', error: error.message });
    }
});

// POST /api/mvp/usuarios - Crear nuevo usuario
router.post('/usuarios', async (req, res) => {
    try {
        const { usuario, contrasena, email } = req.body;
        
        if (!usuario || !contrasena) {
            return res.status(400).json({
                success: false,
                message: 'Usuario y contraseña son requeridos'
            });
        }
        
        const nuevoUsuario = await usuarioPresentador.crearUsuarioPublico({
            username: usuario,
            password: contrasena,
            email: email
        });
        
        res.status(201).json({
            success: true,
            message: 'Usuario creado exitosamente',
            data: nuevoUsuario
        });
    } catch (error) {
        console.error('Error al crear usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear usuario',
            error: error.message
        });
    }
});

// PUT /api/mvp/usuarios/:id - Actualizar usuario
router.put('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { usuario, contrasena, email } = req.body;
        
        const usuarioActualizado = await usuarioPresentador.actualizarUsuario(parseInt(id), usuario, contrasena, email);
        
        if (!usuarioActualizado) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        res.json({
            success: true,
            message: 'Usuario actualizado exitosamente',
            data: usuarioActualizado
        });
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar usuario',
            error: error.message
        });
    }
});

// GET /api/mvp/usuarios/buscar/:username - Buscar usuario por username
router.get('/usuarios/buscar/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const usuario = await usuarioPresentador.buscarUsuarioPorUsername(username);
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: usuario
        });
    } catch (error) {
        console.error('Error al buscar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al buscar usuario',
            error: error.message
        });
    }
});

export default router;