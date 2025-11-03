import { UserRepository } from '/mvvm/static/Models/UserRepository.js';

/**
 * UserService - Cliente
 * Servicio para operaciones de usuario en el lado cliente
 */
export class UserService {
    constructor() {
        this.userRepository = new UserRepository();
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
            return await this.userRepository.getById(id);
        } catch (error) {
            throw new Error(`Error al obtener usuario: ${error.message}`);
        }
    }

    /**
     * Crear nuevo usuario
     */
    async createUser(userData) {
        try {
            // Validar datos antes de enviar
            const validation = this.validateUserData(userData);
            if (!validation.isValid) {
                throw new Error(validation.errors.join(', '));
            }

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
            // Validar datos antes de enviar
            const validation = this.validateUserData(userData);
            if (!validation.isValid) {
                throw new Error(validation.errors.join(', '));
            }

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
            if (!searchTerm || searchTerm.trim().length === 0) {
                return await this.getAllUsers();
            }
            return await this.userRepository.search(searchTerm.trim());
        } catch (error) {
            throw new Error(`Error en la búsqueda: ${error.message}`);
        }
    }

    /**
     * Validar datos del usuario
     */
    validateUserData(userData) {
        const errors = [];

        if (!userData.username || userData.username.trim().length < 3) {
            errors.push('El nombre de usuario debe tener al menos 3 caracteres');
        }

        if (!userData.email || !this.isValidEmail(userData.email)) {
            errors.push('El email debe tener un formato válido');
        }

        if (!userData.password || userData.password.length < 6) {
            errors.push('La contraseña debe tener al menos 6 caracteres');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validar formato de email
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Verificar si un usuario existe
     */
    async userExists(username, email) {
        try {
            const users = await this.getAllUsers();
            return users.some(user => 
                user.username.toLowerCase() === username.toLowerCase() || 
                user.email.toLowerCase() === email.toLowerCase()
            );
        } catch (error) {
            throw new Error(`Error al verificar usuario: ${error.message}`);
        }
    }
}