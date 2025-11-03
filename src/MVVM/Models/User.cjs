/**
 * User Model - Modelo simple para MVVM
 */
class User {
    constructor(data = {}) {
        this.id = data.id || null;
        this.username = data.username || '';
        this.email = data.email || '';
        this.password = data.password || '';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Crear instancia desde JSON
     */
    static fromJSON(json) {
        return new User(json);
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
     * Validar el modelo
     */
    validate() {
        const errors = {};

        if (!this.username || this.username.trim() === '') {
            errors.username = 'El nombre de usuario es requerido';
        }

        if (!this.email || this.email.trim() === '') {
            errors.email = 'El email es requerido';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
            errors.email = 'El formato del email no es válido';
        }

        if (!this.password || this.password.trim() === '') {
            errors.password = 'La contraseña es requerida';
        } else if (this.password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        return errors;
    }

    /**
     * Verificar si el modelo es válido
     */
    isValid() {
        return Object.keys(this.validate()).length === 0;
    }
}

module.exports = { User };