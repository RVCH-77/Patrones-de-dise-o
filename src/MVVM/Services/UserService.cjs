const UserDatabaseRepository = require('../Models/UserDatabaseRepository.cjs');

/**
 * UserService - Servicio simple para MVVM
 * Capa de servicio unificada sin separación CQRS
 */
class UserService {
    constructor() {
        this.userRepository = new UserDatabaseRepository();
    }

    /**
     * Obtener todos los usuarios
     */
    async getAllUsers() {
        try {
            return await this.userRepository.getAll();
        } catch (error) {
            throw new Error(`Error al obtener usuarios: ${error.message}`);
        }
    }

    /**
     * Obtener usuario por ID
     */
    async getUserById(id) {
        try {
            const user = await this.userRepository.getById(id);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }
            return user;
        } catch (error) {
            throw new Error(`Error al obtener usuario: ${error.message}`);
        }
    }

    /**
     * Crear nuevo usuario
     */
    async createUser(userData) {
        try {
            return await this.userRepository.create(userData);
        } catch (error) {
            throw new Error(`Error al crear usuario: ${error.message}`);
        }
    }

    /**
     * Actualizar usuario
     */
    async updateUser(id, userData) {
        try {
            return await this.userRepository.update(id, userData);
        } catch (error) {
            throw new Error(`Error al actualizar usuario: ${error.message}`);
        }
    }

    /**
     * Eliminar usuario
     */
    async deleteUser(id) {
        try {
            return await this.userRepository.delete(id);
        } catch (error) {
            throw new Error(`Error al eliminar usuario: ${error.message}`);
        }
    }

    /**
     * Buscar usuarios
     */
    async searchUsers(searchTerm) {
        try {
            return await this.userRepository.search(searchTerm);
        } catch (error) {
            throw new Error(`Error al buscar usuarios: ${error.message}`);
        }
    }

    /**
     * Obtener estadísticas de usuarios
     */
    async getUserStats() {
        try {
            const totalUsers = await this.userRepository.getCount();
            const users = await this.userRepository.getAll();
            
            return {
                total: totalUsers,
                recent: users.slice(-5), // Últimos 5 usuarios
                totalToday: users.filter(user => {
                    const today = new Date().toDateString();
                    const userDate = new Date(user.createdAt).toDateString();
                    return today === userDate;
                }).length
            };
        } catch (error) {
            throw new Error(`Error al obtener estadísticas: ${error.message}`);
        }
    }

    /**
     * Validar datos de usuario
     */
    validateUserData(userData) {
        const errors = {};

        if (!userData.username || userData.username.trim() === '') {
            errors.username = 'El nombre de usuario es requerido';
        } else if (userData.username.length < 3) {
            errors.username = 'El nombre de usuario debe tener al menos 3 caracteres';
        }

        if (!userData.email || userData.email.trim() === '') {
            errors.email = 'El email es requerido';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
            errors.email = 'El formato del email no es válido';
        }

        if (!userData.password || userData.password.trim() === '') {
            errors.password = 'La contraseña es requerida';
        } else if (userData.password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors: errors
        };
    }

    /**
     * Verificar si un usuario existe
     */
    async userExists(username, email, excludeId = null) {
        try {
            const usernameExists = await this.userRepository.existsByUsername(username);
            const emailExists = await this.userRepository.existsByEmail(email);
            
            if (usernameExists || emailExists) {
                return {
                    exists: true,
                    message: usernameExists ? 'El nombre de usuario ya existe' : 'El email ya está registrado'
                };
            }
            
            return {
                exists: false,
                message: null
            };
        } catch (error) {
            throw new Error(`Error al verificar usuario: ${error.message}`);
        }
    }
}

module.exports = UserService;