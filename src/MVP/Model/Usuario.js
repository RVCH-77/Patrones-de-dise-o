/**
 * Modelo Usuario - Representa la entidad Usuario del sistema
 * Contiene las propiedades y métodos relacionados con un usuario
 */
class Usuario {
    constructor(id, username,  email, password) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
    }

    // Método para validar si el usuario tiene datos válidos
    esValido() {
        return this.username && this.username.trim() !== '';
    }

    // Método obtener información básica del usuario (sin password)
    getInfoBasica() {
        return {
            id: this.id,
            username: this.username,
            email: this.email
        };
    }

    // Método actualiza los datos del usuario
    actualizarDatos(nuevoUsername, nuevoEmail) {
        if (nuevoUsername && nuevoUsername.trim() !== '') {
            this.username = nuevoUsername;
        }
        if (nuevoEmail) {
            this.email = nuevoEmail;
        }
    }

    // Método estático crea un usuario desde datos del formulario
    static crearDesdeFormulario(datosFormulario) {
        return new Usuario(
            null, // ID se asigna en la base de datos
            datosFormulario.username,
            datosFormulario.email,
            datosFormulario.password
        );
    }

    // Método estático para crear un usuario desde datos de la base de datos
    static crearDesdeBD(datosBD) {
        const usuario = new Usuario(
            datosBD.id_usuario || datosBD.id,
            datosBD.usuario || datosBD.username,
            datosBD.email,
            datosBD.contrasena || datosBD.password
        );
        
        return usuario;
    }

    // Método para convertir el usuario a formato para insertar en BD
    toInsertFormat() {
        return {
            usuario: this.username,
            contrasena: this.password,
            email: this.email
        };
    }
}

export default Usuario;