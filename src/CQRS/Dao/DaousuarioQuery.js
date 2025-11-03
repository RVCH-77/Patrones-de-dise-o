import { UserRepository } from '../Models/UsuarioCqrs.js';

// Handlers para procesar Queries (operaciones de lectura)
export class QueryHandlers {
    constructor() {
        this.userRepository = new UserRepository();
    }

    // Handler para GetAllUsersQuery
    async handleGetAllUsers(query) {
        try {
            // Validar la query
            const validation = query.validate();
            if (!validation.isValid) {
                throw new Error(`Errores de validación: ${validation.errors.join(', ')}`);
            }

            // Obtener parámetros de paginación
            const { limit, offset } = query.getPaginationParams();

            // Obtener usuarios
            const users = await this.userRepository.getAllUsers(limit, offset);

            return {
                success: true,
                data: users,
                metadata: {
                    count: users.length,
                    limit: limit,
                    offset: offset,
                    timestamp: new Date()
                }
            };

        } catch (error) {
            console.error('Error en handleGetAllUsers:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Handler para GetUserByIdQuery
    async handleGetUserById(query) {
        try {
            // Validar la query
            const validation = query.validate();
            if (!validation.isValid) {
                throw new Error(`Errores de validación: ${validation.errors.join(', ')}`);
            }

            // Obtener usuario por ID
            const user = await this.userRepository.getUserById(query.id);

            if (!user) {
                return {
                    success: false,
                    error: 'Usuario no encontrado'
                };
            }

            return {
                success: true,
                data: user,
                metadata: {
                    timestamp: new Date()
                }
            };

        } catch (error) {
            console.error('Error en handleGetUserById:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Handler para SearchUserByUsernameQuery
    async handleSearchUserByUsername(query) {
        try {
            // Validar la query
            const validation = query.validate();
            if (!validation.isValid) {
                throw new Error(`Errores de validación: ${validation.errors.join(', ')}`);
            }

            // Obtener término de búsqueda
            const searchTerm = query.getSearchTerm();

            // Buscar usuarios
            const users = await this.userRepository.searchUsersByUsername(searchTerm, query.exactMatch);

            return {
                success: true,
                data: users,
                metadata: {
                    count: users.length,
                    searchTerm: query.username,
                    exactMatch: query.exactMatch,
                    timestamp: new Date()
                }
            };

        } catch (error) {
            console.error('Error en handleSearchUserByUsername:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}