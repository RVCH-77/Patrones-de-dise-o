/**
 * Aplicación principal que demuestra la integración con API externa
 * Implementa DDD (Domain Driven Design) para la gestión de usuarios
 * Versión con sincronización bidireccional entre APIs
 */

import ApiExternaService from './apiservice/ApiExternalService.js';

async function main() {
    
    const apiService = new ApiExternaService();
    
    try {
        // 1. Obtener usuarios de ambas APIs
        console.log('=== OBTENIENDO USUARIOS DE AMBAS APIS ===');
        const usuarios = await apiService.GetUsuarios();
        
        console.log('\n Usuarios obtenidos:');
        usuarios.forEach((usuario, index) => {
            console.log(`${index + 1}. [${usuario.origen}] ${usuario.username} - ${usuario.email} (ID: ${usuario.id})`);
        });
        

        // 2. Insertar usuario de prueba en ambas APIs
        console.log('\n***** INSERTANDO USUARIO EN AMBAS APIS *****');
        const nuevoUsuario = {
            username: 'axel',
            password: 'password123',
            email: 'chris@ejemplo.com'
        };
        
        console.log('Datos del nuevo usuario:', nuevoUsuario);
        const resultadoInsercion = await apiService.InsertUsuario(nuevoUsuario);
        
        console.log('\nResultado de inserción:');
        console.log('- Éxito general:', resultadoInsercion.success);
        console.log('- Mensaje:', resultadoInsercion.mensaje);
        
        if (resultadoInsercion.detalles) {
            console.log('\n Detalles por API:');
            console.log('• API Externa:', resultadoInsercion.detalles.apiExterna);
            console.log('• BD Local:', resultadoInsercion.detalles.bdLocal);
        }
        
        // 3. Verificar usuarios después de la inserción
        console.log('\n***** VERIFICANDO USUARIOS DESPUÉS DE INSERCIÓN *****');
        const usuariosActualizados = await apiService.GetUsuarios();
    
        console.log('\nAplicación completada exitosamente');
        
    } catch (error) {
        console.error('Error en la aplicación principal:', error);
    }
}

// Ejecutar la aplicación
main();