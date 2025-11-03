import { UserRepository } from '../Models/UsuarioCqrs.js';

// Handlers para procesar Commands (operaciones de escritura)
export class CommandHandlers {
    constructor() {
        this.userRepository = new UserRepository();
    }

    // dao para CreateUserCommand
    async handleCreateUser(command) {
        try {
            // Validar el comando
            const validation = command.validate();
            if (!validation.isValid) {
                throw new Error(`Errores de validación: ${validation.errors.join(', ')}`);
            }

            // Verificar si el usuario ya existe
            const existsByUsername = await this.userRepository.existsByUsername(command.username);
            if (existsByUsername) {
                throw new Error('Ya existe un usuario con ese nombre de usuario');
            }

            // Verificar si el email ya existe (si se proporciona)
            if (command.email) {
                const existsByEmail = await this.userRepository.existsByEmail(command.email);
                if (existsByEmail) {
                    throw new Error('Ya existe un usuario con ese email');
                }
            }

            // Crear el usuario
            const userId = await this.userRepository.createUser(
                command.username,
                command.password,
                command.email
            );

            return {
                success: true,
                data: {
                    id: userId,
                    message: 'Usuario creado exitosamente'
                }
            };

        } catch (error) {
            console.error('Error en handleCreateUser:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // dao para UpdateUserCommand
    async handleUpdateUser(command) {
        try {
            // Validar el comando
            const validation = command.validate();
            if (!validation.isValid) {
                throw new Error(`Errores de validación: ${validation.errors.join(', ')}`);
            }

            // Verificar que el usuario existe
            const existingUser = await this.userRepository.getUserById(command.id);
            if (!existingUser) {
                throw new Error('Usuario no encontrado');
            }

            // Obtener los campos a actualizar
            const updateFields = command.getUpdateFields();
            
            // Verificar conflictos de username si se está actualizando
            if (updateFields.usuario && updateFields.usuario !== existingUser.usuario) {
                const existsByUsername = await this.userRepository.existsByUsername(updateFields.usuario);
                if (existsByUsername) {
                    throw new Error('Ya existe un usuario con ese nombre de usuario');
                }
            }

            // Verificar conflictos de email si se está actualizando
            if (updateFields.email && updateFields.email !== existingUser.email) {
                const existsByEmail = await this.userRepository.existsByEmail(updateFields.email);
                if (existsByEmail) {
                    throw new Error('Ya existe un usuario con ese email');
                }
            }

            // Actualizar el usuario
            const affectedRows = await this.userRepository.updateUser(command.id, updateFields);
            
            if (affectedRows === 0) {
                throw new Error('No se pudo actualizar el usuario');
            }

            return {
                success: true,
                data: {
                    id: command.id,
                    affectedRows: affectedRows,
                    message: 'Usuario actualizado exitosamente'
                }
            };

        } catch (error) {
            console.error('Error en handleUpdateUser:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // dao para DeleteUserCommand
    async handleDeleteUser(command) {
        try {
            // Validar el comando
            const validation = command.validate();
            if (!validation.isValid) {
                throw new Error(`Errores de validación: ${validation.errors.join(', ')}`);
            }

            // Verificar que el usuario existe
            const existingUser = await this.userRepository.getUserById(command.id);
            if (!existingUser) {
                throw new Error('Usuario no encontrado');
            }

            // Eliminar el usuario
            const affectedRows = await this.userRepository.deleteUser(command.id);
            
            if (affectedRows === 0) {
                throw new Error('No se pudo eliminar el usuario');
            }

            return {
                success: true,
                data: {
                    id: command.id,
                    affectedRows: affectedRows,
                    message: 'Usuario eliminado exitosamente'
                }
            };

        } catch (error) {
            console.error('Error en handleDeleteUser:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}