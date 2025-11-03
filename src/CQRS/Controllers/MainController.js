import { CQRSController } from './CQRSController.js';
import { UserRepository } from '../Models/UsuarioCqrs.js';

/**
 * Controlador principal que implementa el flujo diferenciado:
 * - Comandos (Escritura): Vista > Controlador > CQRS > DAO
 * - Consultas (Lectura): Vista > Controlador > DAO
 */
export class MainController {
    constructor() {
        this.cqrsController = new CQRSController();
        this.userRepository = new UserRepository();
    }

    // ========== COMANDOS (ESCRITURA) - Flujo: Vista > Controlador > CQRS > DAO ==========

    /**
     * Registro de cuenta - Pasa por CQRS
     * Flujo: Vista > Controlador > CQRS > DAO
     */
    async registerAccount(req, res) {
        try {
            console.log(' Registro de cuenta: Vista > Controlador > CQRS > DAO');
            
            // El controlador delega al CQRS para comandos de escritura
            await this.cqrsController.createUser(req, res);
            
        } catch (error) {
            console.error('Error en registro de cuenta:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                error: error.message
            });
        }
    }

    /**
     * Actualización de perfil - Pasa por CQRS
     * Flujo: Vista > Controlador > CQRS > DAO
     */
    async updateProfile(req, res) {
        try {
            console.log('Actualización de perfil: Vista > Controlador > CQRS > DAO');
            
            // El controlador delega al CQRS para comandos de escritura
            await this.cqrsController.updateUser(req, res);
            
        } catch (error) {
            console.error('Error en actualización de perfil:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                error: error.message
            });
        }
    }

    /**
     * Eliminación de usuario - Pasa por CQRS
     * Flujo: Vista > Controlador > CQRS > DAO
     */
    async deleteAccount(req, res) {
        try {
            console.log('Eliminación de cuenta: Vista > Controlador > CQRS > DAO');
            
            // El controlador delega al CQRS para comandos de escritura
            await this.cqrsController.deleteUser(req, res);
            
        } catch (error) {
            console.error('Error en eliminación de cuenta:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                error: error.message
            });
        }
    }

    // ========== CONSULTAS (LECTURA) - Flujo: Vista > Controlador > DAO ==========

    /**
     * Obtener todos los usuarios - Acceso directo al DAO
     * Flujo: Vista > Controlador > DAO
     */
    async getAllUsers(req, res) {
        try {
            console.log(' Obtener todos los usuarios: Vista > Controlador > DAO');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            // Acceso directo al DAO para consultas
            const users = await this.userRepository.getAllUsers(limit, offset);
            const totalUsers = await this.userRepository.getTotalUsersCount();
            
            res.status(200).json({
                success: true,
                data: {
                    users: users,
                    pagination: {
                        currentPage: page,
                        totalPages: Math.ceil(totalUsers / limit),
                        totalUsers: totalUsers,
                        limit: limit
                    }
                },
                flow: 'Vista > Controlador > DAO'
            });

        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuarios',
                error: error.message
            });
        }
    }

    /**
     * Obtener usuario por ID - Acceso directo al DAO
     * Flujo: Vista > Controlador > DAO
     */
    async getUserById(req, res) {
        try {
            console.log(' Obtener usuario por ID: Vista > Controlador > DAO');
            
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de usuario inválido'
                });
            }

            // Acceso directo al DAO para consultas
            const user = await this.userRepository.getUserById(parseInt(id));

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                data: user,
                flow: 'Vista > Controlador > DAO'
            });

        } catch (error) {
            console.error('Error al obtener usuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuario',
                error: error.message
            });
        }
    }

    /**
     * Buscar usuarios por nombre - Acceso directo al DAO
     * Flujo: Vista > Controlador > DAO
     */
    async searchUsersByUsername(req, res) {
        try {
            console.log(' Buscar usuarios: Vista > Controlador > DAO');
            
            const { username } = req.query;

            if (!username || username.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Parámetro de búsqueda requerido'
                });
            }

            // Acceso directo al DAO para consultas
            const users = await this.userRepository.searchUsersByUsername(username.trim());

            res.status(200).json({
                success: true,
                data: users,
                flow: 'Vista > Controlador > DAO'
            });

        } catch (error) {
            console.error('Error en búsqueda de usuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error en búsqueda de usuarios',
                error: error.message
            });
        }
    }

    /**
     * Obtener estadísticas del sistema - Acceso directo al DAO
     * Flujo: Vista > Controlador > DAO
     */
    async getSystemStats(req, res) {
        try {
            console.log('🔍 Flujo CONSULTA - Estadísticas del sistema: Vista > Controlador > DAO');
            
            // Acceso directo al DAO para consultas
            const totalUsers = await this.userRepository.getTotalUsersCount();
            
            res.status(200).json({
                success: true,
                data: {
                    totalUsers: totalUsers,
                    cqrsPattern: 'Comandos via CQRS, Consultas via DAO directo',
                    version: '2.0.0',
                    architecture: {
                        commands: 'Vista > Controlador > CQRS > DAO',
                        queries: 'Vista > Controlador > DAO'
                    }
                },
                flow: 'Vista > Controlador > DAO'
            });

        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas del sistema',
                error: error.message
            });
        }
    }
}