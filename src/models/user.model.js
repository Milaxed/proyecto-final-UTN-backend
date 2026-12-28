import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    email_verificado: {
        type: Boolean,
        default: false
    },
    verification_token: {
        type: String,
        default: null
    },
    reset_password_token: {
        type: String,
        default: null
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    }
})


export const USUARIOS_COLLECTION_NAME = "usuarios"
const Usuario = mongoose.model(USUARIOS_COLLECTION_NAME, userSchema)

export default Usuario