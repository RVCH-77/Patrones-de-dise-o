import express from 'express';
import { MainController } from '../Controllers/MainController.js';

const router = express.Router();
const mainController = new MainController();

// ========== RUTAS DE COMANDOS (Escritura) - Vista > Controlador > CQRS > DAO ==========

// POST /api/cqrs/register - Registro de cuenta (pasa por CQRS)
router.post('/register', async (req, res) => {
    await mainController.registerAccount(req, res);
});

// POST /api/cqrs/users - Crear usuario (pasa por CQRS)
router.post('/users', async (req, res) => {
    await mainController.registerAccount(req, res);
});

// PUT /api/cqrs/profile/:id - Actualizar perfil (pasa por CQRS)
router.put('/profile/:id', async (req, res) => {
    await mainController.updateProfile(req, res);
});

// PUT /api/cqrs/users/:id - Actualizar usuario (pasa por CQRS)
router.put('/users/:id', async (req, res) => {
    await mainController.updateProfile(req, res);
});

// DELETE /api/cqrs/users/:id - Eliminar usuario (pasa por CQRS)
router.delete('/users/:id', async (req, res) => {
    await mainController.deleteAccount(req, res);
});

// ========== RUTAS DE CONSULTAS (Lectura) - Vista > Controlador > DAO ==========

// GET /api/cqrs/users - Obtener todos los usuarios (acceso directo al DAO)
router.get('/users', async (req, res) => {
    await mainController.getAllUsers(req, res);
});

// GET /api/cqrs/users/:id - Obtener usuario por ID (acceso directo al DAO)
router.get('/users/:id', async (req, res) => {
    await mainController.getUserById(req, res);
});

// GET /api/cqrs/search - Buscar usuarios por nombre (acceso directo al DAO)
router.get('/search', async (req, res) => {
    await mainController.searchUsersByUsername(req, res);
});

// ========== RUTAS DE UTILIDAD ==========

// GET /api/cqrs/stats - Obtener estadísticas del sistema (acceso directo al DAO)
router.get('/stats', async (req, res) => {
    await mainController.getSystemStats(req, res);
});

// GET /api/cqrs/health - Health check del módulo CQRS
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Módulo CQRS funcionando correctamente',
        timestamp: new Date(),
        pattern: 'Command Query Responsibility Segregation',
        version: '1.0.0'
    });
});

export default router;