// Command para actualizar un usuario existente
export class UpdateUserCommand {
    constructor(id, username, email, password) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.timestamp = new Date();
    }

    // Validación básica del comando
    validate() {
        const errors = [];
        
        if (!this.id || isNaN(this.id) || this.id <= 0) {
            errors.push('ID de usuario válido es requerido');
        }
        
        // Al menos un campo proporcionado para actualizar
        if (!this.username && !this.email && !this.password) {
            errors.push('Se requiere al menos un campo para actualizar (username, email o password)');
        }
        
        // Validación de email si se proporciona
        if (this.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(this.email)) {
                errors.push('El formato del email no es válido');
            }
        }
        
        // validar maximo numero de usuario 30 caracteres
        if (this.username && this.username.length > 30) {
            errors.push('El nombre de usuario no puede tener más de 30 caracteres');
        }
        
        // validar contrasena con max 6 caracteres
        if (this.password && this.password.length > 6) {
            errors.push('La contraseña no puede tener más de 6 caracteres');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Obtener solo los campos que se van a actualizar
    getUpdateFields() {
        const fields = {};
        
        if (this.username && this.username.trim().length > 0) {
            fields.usuario = this.username.trim();
        }
        
        if (this.email && this.email.trim().length > 0) {
            fields.email = this.email.trim();
        }
        
        if (this.password && this.password.trim().length > 0) {
            fields.contrasena = this.password.trim();
        }
        
        return fields;
    }
}