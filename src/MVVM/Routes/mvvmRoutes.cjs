const express = require('express');
const UserService = require('../Services/UserService.cjs');

const router = express.Router();
const userService = new UserService();

// Obtener todos los usuarios
router.get('/users', async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        
        let users;
        if (search) {
            users = await userService.searchUsers(search);
        } else {
            users = await userService.getAllUsers();
        }
        
        // Paginación
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const paginatedUsers = users.slice(startIndex, endIndex);
        
        const stats = await userService.getUserStats();
        
        res.json({
            success: true,
            data: paginatedUsers,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(users.length / limit),
                totalUsers: users.length,
                hasNext: endIndex < users.length,
                hasPrevious: page > 1
            },
            stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuarios',
            error: error.message
        });
    }
});

// Obtener usuario por ID
router.get('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userService.getUserById(parseInt(id));
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuario',
            error: error.message
        });
    }
});

// Crear nuevo usuario
router.post('/users', async (req, res) => {
    try {
        const userData = req.body;
        
        // Validar datos
        const validation = await userService.validateUserData(userData);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Datos de usuario inválidos',
                errors: validation.errors
            });
        }
        
        // Verificar si el usuario ya existe
        const exists = await userService.userExists(userData.username, userData.email);
        if (exists.exists) {
            return res.status(409).json({
                success: false,
                message: exists.message
            });
        }
        
        const newUser = await userService.createUser(userData);
        
        res.status(201).json({
            success: true,
            message: 'Usuario creado exitosamente',
            data: newUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al crear usuario',
            error: error.message
        });
    }
});

// Actualizar usuario
router.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const userData = req.body;
        
        // Verificar si el usuario existe
        const existingUser = await userService.getUserById(parseInt(id));
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        // Validar datos
        const validation = await userService.validateUserData(userData);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Datos de usuario inválidos',
                errors: validation.errors
            });
        }
        
        // Verificar si el username/email ya existe (excluyendo el usuario actual)
        const exists = await userService.userExists(userData.username, userData.email, parseInt(id));
        if (exists.exists) {
            return res.status(409).json({
                success: false,
                message: exists.message
            });
        }
        
        const updatedUser = await userService.updateUser(parseInt(id), userData);
        
        res.json({
            success: true,
            message: 'Usuario actualizado exitosamente',
            data: updatedUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al actualizar usuario',
            error: error.message
        });
    }
});

// Eliminar usuario
router.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si el usuario existe
        const existingUser = await userService.getUserById(parseInt(id));
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        await userService.deleteUser(parseInt(id));
        
        res.json({
            success: true,
            message: 'Usuario eliminado exitosamente'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al eliminar usuario',
            error: error.message
        });
    }
});

// Buscar usuarios
router.get('/users/search/:term', async (req, res) => {
    try {
        const { term } = req.params;
        const { page = 1, limit = 10 } = req.query;
        
        const users = await userService.searchUsers(term);
        
        // Paginación
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const paginatedUsers = users.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            data: paginatedUsers,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(users.length / limit),
                totalUsers: users.length,
                hasNext: endIndex < users.length,
                hasPrevious: page > 1
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al buscar usuarios',
            error: error.message
        });
    }
});

// Obtener estadísticas de usuarios
router.get('/stats', async (req, res) => {
    try {
        const stats = await userService.getUserStats();
        
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas',
            error: error.message
        });
    }
});

module.exports = router;