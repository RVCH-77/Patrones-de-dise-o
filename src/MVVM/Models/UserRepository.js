import { User } from './User.js';

/**
 * UserRepository - Repositorio para MVVM que se conecta a la API
 * Maneja todas las operaciones de datos a través de HTTP
 */
export class UserRepository {
    constructor() {
        this.baseUrl = 'http://localhost:3000/api/mvvm';
    }

    /**
     * Realizar petición HTTP
     */
    async makeRequest(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('Request failed:', error);
            throw error;
        }
    }

    /**
     * Obtener todos los usuarios
     */
    async getAll() {
        try {
            const response = await this.makeRequest(`${this.baseUrl}/users`);
            return response.data.map(userData => User.fromJSON(userData));
        } catch (error) {
            console.error('Error getting all users:', error);
            throw error;
        }
    }

    /**
     * Obtener usuario por ID
     */
    async getById(id) {
        try {
            const response = await this.makeRequest(`${this.baseUrl}/users/${id}`);
            return User.fromJSON(response.data);
        } catch (error) {
            if (error.message.includes('404')) {
                return null;
            }
            console.error('Error getting user by ID:', error);
            throw error;
        }
    }

    /**
     * Crear nuevo usuario
     */
    async create(userData) {
        try {
            const response = await this.makeRequest(`${this.baseUrl}/users`, {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            return User.fromJSON(response.data);
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    /**
     * Actualizar usuario
     */
    async update(id, userData) {
        try {
            const response = await this.makeRequest(`${this.baseUrl}/users/${id}`, {
                method: 'PUT',
                body: JSON.stringify(userData)
            });
            return User.fromJSON(response.data);
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }

    /**
     * Eliminar usuario
     */
    async delete(id) {
        try {
            await this.makeRequest(`${this.baseUrl}/users/${id}`, {
                method: 'DELETE'
            });
            return true;
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }

    /**
     * Buscar usuarios por término
     */
    async search(searchTerm) {
        try {
            if (!searchTerm || searchTerm.trim() === '') {
                return await this.getAll();
            }

            const response = await this.makeRequest(`${this.baseUrl}/users/search/${encodeURIComponent(searchTerm)}`);
            return response.data.map(userData => User.fromJSON(userData));
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    }

    /**
     * Verificar si existe usuario por username
     */
    async existsByUsername(username) {
        try {
            const users = await this.getAll();
            return users.some(user => user.username === username);
        } catch (error) {
            console.error('Error checking username existence:', error);
            return false;
        }
    }

    /**
     * Verificar si existe usuario por email
     */
    async existsByEmail(email) {
        try {
            const users = await this.getAll();
            return users.some(user => user.email === email);
        } catch (error) {
            console.error('Error checking email existence:', error);
            return false;
        }
    }

    /**
     * Obtener conteo de usuarios
     */
    async getCount() {
        try {
            const response = await this.makeRequest(`${this.baseUrl}/stats`);
            return response.data.totalUsers || 0;
        } catch (error) {
            console.error('Error getting user count:', error);
            return 0;
        }
    }
}