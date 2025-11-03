// Query para obtener todos los usuarios
export class GetAllUsersQuery {
    constructor(limit = null, offset = null) {
        this.limit = limit;
        this.offset = offset;
        this.timestamp = new Date();
    }

    // Validación básica de la query
    validate() {
        const errors = [];
        
        if (this.limit !== null && (isNaN(this.limit) || this.limit <= 0)) {
            errors.push('El límite debe ser un número positivo');
        }
        
        if (this.offset !== null && (isNaN(this.offset) || this.offset < 0)) {
            errors.push('El offset debe ser un número no negativo');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Obtener parámetros de paginación
    getPaginationParams() {
        return {
            limit: this.limit,
            offset: this.offset
        };
    }
}