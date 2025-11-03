// Query para buscar usuarios por nombre de usuario
export class SearchUserByUsernameQuery {
    constructor(username, exactMatch = false) {
        this.username = username;
        this.exactMatch = exactMatch; // true para búsqueda exacta, false para búsqueda parcial
        this.timestamp = new Date();
    }

    // Validación básica de la query
    validate() {
        const errors = [];
        
        if (!this.username || this.username.trim().length === 0) {
            errors.push('El nombre de usuario es requerido para la búsqueda');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Obtener el término de búsqueda procesado
    getSearchTerm() {
        if (!this.username) return '';
        
        const cleanUsername = this.username.trim();
        
        // Si no es búsqueda exacta, agregar wildcards para búsqueda parcial
        return this.exactMatch ? cleanUsername : `%${cleanUsername}%`;
    }
}