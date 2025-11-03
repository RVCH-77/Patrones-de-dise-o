import { User } from './User.js';

export class UserRepository {
    constructor() {
        this.baseUrl = '/api/mvvm';
    }

    /**
     * Obtener todos los usuarios
     */
    async getAll() {
        try {
            const response = await fetch(`${this.baseUrl}/users`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            const result = await response.json();
            return result.data.map(userData => new User(userData));
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            throw error;
        }
    }

    /**
     * Obtener usuario por ID
     */
    async getById(id) {
        try {
            const response = await fetch(`${this.baseUrl}/users/${id}`);
            if (!response.ok) {
                if (response.status === 404) {
                    return null;
                }
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            const result = await response.json();
            const userData = result.data;
            return new User(userData);
        } catch (error) {
            console.error('Error al obtener usuario por ID:', error);
            throw error;
        }
    }

    /**
     * Crear nuevo usuario
     */
    async create(userData) {
        try {
            const response = await fetch(`${this.baseUrl}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            const newUserData = result.data;
            return new User(newUserData);
        } catch (error) {
            console.error('Error al crear usuario:', error);
            throw error;
        }
    }

    /**
     * Actualizar usuario
     */
    async update(id, userData) {
        try {
            const response = await fetch(`${this.baseUrl}/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                if (response.status === 404) {
                    return null;
                }
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            const updatedUserData = result.data;
            return new User(updatedUserData);
        } catch (error) {
            console.error('Error al actualizar usuario:', error);
            throw error;
        }
    }

    /**
     * Eliminar usuario
     */
    async delete(id) {
        try {
            const response = await fetch(`${this.baseUrl}/users/${id}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                if (response.status === 404) {
                    return false;
                }
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            return true;
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            throw error;
        }
    }

    /**
     * Buscar usuarios
     */
    async search(searchTerm) {
        try {
            const response = await fetch(`${this.baseUrl}/users/search/${encodeURIComponent(searchTerm)}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            const result = await response.json();
            return result.data.map(userData => new User(userData));
        } catch (error) {
            console.error('Error al buscar usuarios:', error);
            throw error;
        }
    }
}