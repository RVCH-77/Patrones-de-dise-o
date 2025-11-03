/**
 * User Model - Cliente
 * Modelo de datos para el usuario en el lado cliente
 */
export class User {
    constructor(data = {}) {
        this.id = data.id || null;
        this.username = data.username || '';
        this.email = data.email || '';
        this.password = data.password || '';
        this.createdAt = data.createdAt || null;
        this.updatedAt = data.updatedAt || null;
    }

    /**
     * Crear un usuario desde datos JSON
     */
    static fromJSON(data) {
        return new User(
            data.id,
            data.username,
            data.email,
            data.password,
            data.createdAt,
            data.updatedAt
        );
    }

    /**
     * Convertir a JSON
     */
    toJSON() {
        return {
            id: this.id,
            username: this.username,
            email: this.email,
            password: this.password,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    /**
     * Validar datos del usuario
     */
    validate() {
        const errors = {};

        if (!this.username || this.username.trim().length < 3) {
            errors.username = 'El nombre de usuario debe tener al menos 3 caracteres';
        }

        if (!this.email || !this.isValidEmail(this.email)) {
            errors.email = 'El email debe tener un formato válido';
        }

        if (!this.password || this.password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        return errors;
    }

    /**
     * Validar formato de email
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}