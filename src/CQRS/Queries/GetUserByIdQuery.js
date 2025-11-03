// Query para obtener un usuario por ID
export class GetUserByIdQuery {
    constructor(id) {
        this.id = id;
        this.timestamp = new Date();
    }

    // Validación básica de la query
    validate() {
        const errors = [];
        
        if (!this.id || isNaN(this.id) || this.id <= 0) {
            errors.push('ID de usuario válido es requerido');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}