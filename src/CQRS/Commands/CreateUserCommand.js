// Command para crear un nuevo usuario
export class CreateUserCommand {
    constructor(username, email, password) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.timestamp = new Date();
    }

    // Validación básica del comando
    validate() {
        const errors = [];
        
        if (!this.username || this.username.trim().length === 0) {
            errors.push('El nombre de usuario es requerido');
        }
        
        if (!this.email || this.email.trim().length === 0) {
            errors.push('El email es requerido');
        }
        
        if (!this.password || this.password.trim().length === 0) {
            errors.push('La contraseña es requerida');
        }
        
        // Validación de email más permisiva
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (this.email && !emailRegex.test(this.email)) {
            errors.push('El formato del email no es válido');
        }
        // validar maximo numero de usuario 30 caracteres
        if (this.username && this.username.length > 30) {
            errors.push('El nombre de usuario no puede tener más de 30 caracteres');
        }
        
        // validar contrasena con max 50 caracteres (cambiado de 6 a 50)
        if (this.password && this.password.length > 50) {
            errors.push('La contraseña no puede tener más de 50 caracteres');
        }
        
        // validar contrasena con min 3 caracteres
        if (this.password && this.password.length < 3) {
            errors.push('La contraseña debe tener al menos 3 caracteres');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}