//Identificador
//Usr
class UsrPublicoExternoViewModel {
    constructor(usuario) {
        this.Identificador = usuario.id_usuario;
        this.Usr = usuario.usuario;
    }
}

module.exports = UsrPublicoExternoViewModel;