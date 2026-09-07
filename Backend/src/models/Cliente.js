const Usuario = require('./Usuario');

class Cliente extends Usuario {
    constructor(id, email, password, rol, nombre, telefono, direccion) {
        super(id, email, password, rol);
        this.nombre = nombre;
        this.telefono = telefono;
        this.direccion = direccion;
    }
}

export default Cliente;