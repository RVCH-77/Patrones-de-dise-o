//Usr
//Pss  
//PssConfirmacion
class UsrInsertExternoViewModel {
    constructor(usr, pss, pssConfirmacion) {
        this.Usr = usr;
        this.Pss = pss;
        this.PssConfirmacion = pssConfirmacion;
    }

    // Validar campos requeridos
    validarCampos() {
        return this.Usr && this.Pss && this.PssConfirmacion;
    }
    
    // Validar que las contraseñas coincidan
    validarPasswords() {
        return this.Pss === this.PssConfirmacion;
    }
    
    // Obtener datos para insertar (sin confirmación de password)
    getDatosParaInsertar() {
        return {
            usuario: this.Usr,
            password: this.Pss
        };
    }
}

module.exports = UsrInsertExternoViewModel;