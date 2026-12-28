
// Con esto creamos un nuevo tipo de error, los errores esperables del servidor cuta diferencia sera el codigo de estauts
class ServerError extends Error{
    constructor(message, status){
        super(message)
        this.status = status
    }
}

export default ServerError