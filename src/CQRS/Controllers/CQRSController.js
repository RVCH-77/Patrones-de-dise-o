import { CommandHandlers } from '../Dao/DaoUsuarioCommand.js';
import { QueryHandlers } from '../Dao/DaousuarioQuery.js';
import { CreateUserCommand } from '../Commands/CreateUserCommand.js';
import { UpdateUserCommand } from '../Commands/UpdateUserCommand.js';
import { DeleteUserCommand } from '../Commands/DeleteUserCommand.js';
import { GetAllUsersQuery } from '../Queries/GetAllUsersQuery.js';
import { GetUserByIdQuery } from '../Queries/GetUserByIdQuery.js';
import { SearchUserByUsernameQuery } from '../Queries/SearchUserByUsernameQuery.js';

// Controlador principal para el patrón CQRS
export class CQRSController {
    constructor() {
        this.commandHandlers = new CommandHandlers();
        this.queryHandlers = new QueryHandlers();
    }

    // ========== COMMAND ENDPOINTS (Escritura) ==========

    // Crear usuario
    async createUser(req, res) {
        try {
            const { username, password, email } = req.body;
            
            const command = new CreateUserCommand(username, email, password);
            const result = await this.commandHandlers.handleCreateUser(command);

            if (result.success) {
                res.status(201).json({
                    success: true,
                    message: result.data.message,
                    data: { id: result.data.id }
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: result.error
                });
            }

        } catch (error) {
            console.error('Error en createUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    // Actualizar usuario
    async updateUser(req, res) {
        try {
            const { id } = req.params;
            const { username, password, email } = req.body;
            
            const command = new UpdateUserCommand(id, username, password, email);
            const result = await this.commandHandlers.handleUpdateUser(command);

            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: result.data.message,
                    data: { id: result.data.id, affectedRows: result.data.affectedRows }
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: result.error
                });
            }

        } catch (error) {
            console.error('Error en updateUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    // Eliminar usuario
    async deleteUser(req, res) {
        try {
            const { id } = req.params;
            
            const command = new DeleteUserCommand(id);
            const result = await this.commandHandlers.handleDeleteUser(command);

            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: result.data.message,
                    data: { id: result.data.id, affectedRows: result.data.affectedRows }
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: result.error
                });
            }

        } catch (error) {
            console.error('Error en deleteUser:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    // ========== QUERY ENDPOINTS (Lectura) ==========

    // Obtener todos los usuarios
    async getAllUsers(req, res) {
        try {
            const { limit, offset } = req.query;
            
            const query = new GetAllUsersQuery(limit, offset);
            const result = await this.queryHandlers.handleGetAllUsers(query);

            if (result.success) {
                res.status(200).json({
                    success: true,
                    data: result.data,
                    metadata: result.metadata
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: result.error
                });
            }

        } catch (error) {
            console.error('Error en getAllUsers:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    // Obtener usuario por ID
    async getUserById(req, res) {
        try {
            const { id } = req.params;
            
            const query = new GetUserByIdQuery(id);
            const result = await this.queryHandlers.handleGetUserById(query);

            if (result.success) {
                res.status(200).json({
                    success: true,
                    data: result.data,
                    metadata: result.metadata
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: result.error
                });
            }

        } catch (error) {
            console.error('Error en getUserById:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    // Buscar usuarios por nombre de usuario
    async searchUserByUsername(req, res) {
        try {
            const { username } = req.query;
            const exactMatch = req.query.exactMatch === 'true';
            
            const query = new SearchUserByUsernameQuery(username, exactMatch);
            const result = await this.queryHandlers.handleSearchUserByUsername(query);

            if (result.success) {
                res.status(200).json({
                    success: true,
                    data: result.data,
                    metadata: result.metadata
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: result.error
                });
            }

        } catch (error) {
            console.error('Error en searchUserByUsername:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    // ========== MÉTODOS DE UTILIDAD ==========

    // Obtener estadísticas del sistema CQRS
    async getSystemStats(req, res) {
        try {
            const allUsersQuery = new GetAllUsersQuery();
            const result = await this.queryHandlers.handleGetAllUsers(allUsersQuery);

            if (result.success) {
                res.status(200).json({
                    success: true,
                    data: {
                        totalUsers: result.data.length,
                        timestamp: new Date(),
                        cqrsPattern: 'Command Query Responsibility Segregation',
                        version: '1.0.0'
                    }
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'Error al obtener estadísticas'
                });
            }

        } catch (error) {
            console.error('Error en getSystemStats:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
}