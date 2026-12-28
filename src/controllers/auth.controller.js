/* 
    La capa de controller es la capa de la API donde se manejan la recepcion y envio de datos
    Basicamente es la funcion que asociamos al endpoint de express

    Sintaxis: 
        randomRouter.get('/', authMiddleware, authController.randomGet)
*/

import ENVIRONMENT from "../config/environment.config.js"
import { actualizarUsuarioPorId, buscarUsuarioPorEmail, buscarUsuarioPorId, crearUsuario } from "../repository/user.repository.js"
import authService from "../services/auth.service.js"
import ServerError from "../utils/serverError.utils.js"
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { validarEmail, validarStringRequerido } from "../utils/validation.util.js"

class AuthController {
    async register(request, response) {
        const { name, email, password } = request.body || {}

        if (!validarStringRequerido(email)) {
            throw new ServerError('El campo email es requerido', 400)
        }
        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato valido", 400)
        }
        if (!validarStringRequerido(name)) {
            throw new ServerError("El campo name es requerido", 400)
        }
        if (!validarStringRequerido(password)) {
            throw new ServerError("El campo password es requerido", 400)
        }

        const usuarioExistente = await buscarUsuarioPorEmail(email)

        if (usuarioExistente) {
            throw new ServerError("Ya existe un usuario con ese email", 409)
        }

        const contraseniaEncriptada = await bcrypt.hash(password, 12)

        const usuarioCreado = await crearUsuario(name, email, contraseniaEncriptada)

        const token_de_verificacion = authService.generarTokenVerificacion(email, usuarioCreado._id)

        await actualizarUsuarioPorId(usuarioCreado._id, {
            verification_token: token_de_verificacion
        })

        await authService.enviarMailVerificacion(email, token_de_verificacion)

        return response.status(201).json({
            ok: true,
            message: "Usuario creado correctamente",
            data: {
                user_created: {
                    id: usuarioCreado._id,
                    nombre: usuarioCreado.nombre,
                    email: usuarioCreado.email
                },
                id_created: usuarioCreado._id
            }
        })
    }

    async login(request, response) {
        const { email, password } = request.body || {}

        if (!validarStringRequerido(email)) {
            throw new ServerError("El campo email es requerido", 400)
        }
        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato valido", 400)
        }
        if (!validarStringRequerido(password)) {
            throw new ServerError("El campo password es requerido", 400)
        }

        const usuario = await buscarUsuarioPorEmail(email)
        if (!usuario) {
            throw new ServerError("Mail o contraseña incorrecta", 401)
        }

        if(!usuario.email_verificado){
            throw new ServerError('Cuenta no verificada, verifica tu correo electronico', 403)
        }

        const esLaContraseniaCorrecta = await bcrypt.compare(password, usuario.password)
        if (!esLaContraseniaCorrecta) {
            throw new ServerError("Mail o contraseña incorrecta", 401)
        }

        /* Estos datos se guardaran en la credencial de acceso, IMPORTANTE NO COLOCAR DATOS SENSIBLES */
        const datos_sesion = {
            email: usuario.email,
            nombre: usuario.nombre,
            fecha_creacion: usuario.fecha_creacion,
            id: usuario._id
        }

        /* 
        Firmar un jsonwebtoken
        un JSONWEBTOKEN es un objeto de JS pasado a JSON y luego pasado a base64, a su vez este token estara firmado por medio de una clave encriptada, osea que info esta "publica" pero la gracia es que esta FIRMADA, es decir que podemos verificar su autoria

        .sign recibe: 
            1. contenido (un objeto de JS con los datos a guardar en sesion)
            2. clave
        */
        const access_token = jwt.sign(
            datos_sesion,
            ENVIRONMENT.JWT_SECRET_KEY
        )

        return response.status(200).json({
            ok: true,
            message: "Sesion iniciada con exito",
            data: {
                access_token
            }
        })
    }

    /* 
    GET /api/auth/verify-email/:verification_token

    request.params va a tener el sig formato {verification_token: string}

    1. Verificar que el token sea valido
    2. Tomar el id del token o el email y buscar al usuario en la DB (sino existe es error)
    3. Verificar que el usuario no tenga ya su cuenta verificada (sino error de ya verificado)
    4. Modificar la propiedad email_verificado a true y responder con exito
    */
    async verifyEmail(request, response) {
        const { verification_token } = request.params;

        let datos_token;

        try {
            datos_token = jwt.verify(
                verification_token,
                ENVIRONMENT.JWT_SECRET_KEY
            );
        } catch (error) {
            if (
                error instanceof jwt.JsonWebTokenError ||
                error instanceof jwt.TokenExpiredError ||
                error instanceof jwt.NotBeforeError
            ) {
                throw new ServerError("Token de verificación inválido", 401)
            }
            throw error
        }

        const usuario = await buscarUsuarioPorId(datos_token.id);

        if (!usuario) {
            throw new ServerError("Usuario no encontrado", 404)
        }

        if (usuario.email_verificado) {
            throw new ServerError("El email ya fue verificado", 409)
        }

        if (usuario.verification_token && usuario.verification_token !== verification_token) {
            throw new ServerError("Token de verificación inválido", 401)
        }

        await actualizarUsuarioPorId(usuario._id, {
            email_verificado: true,
            verification_token: null
        });

        return response.status(200).json({
            ok: true,
            message: "Email verificado correctamente"
        });
    }

    async resendVerificationEmail(request, response) {
        const { email } = request.body || {}

        if (!validarStringRequerido(email)) {
            throw new ServerError('El campo email es requerido', 400)
        }
        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato valido", 400)
        }

        const usuario = await buscarUsuarioPorEmail(email)

        if (usuario && !usuario.email_verificado) {
            const token_de_verificacion = authService.generarTokenVerificacion(usuario.email, usuario._id)

            await actualizarUsuarioPorId(usuario._id, {
                verification_token: token_de_verificacion
            })

            await authService.enviarMailVerificacion(usuario.email, token_de_verificacion)
        }

        return response.status(200).json({
            ok: true,
            message: "Te enviaremos un correo electronico con los pasos para verificar tu cuenta"
        })
    }

    async forgotPassword(request, response) {
        const { email } = request.body || {}

        if (!validarStringRequerido(email)) {
            throw new ServerError('El campo email es requerido', 400)
        }
        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato valido", 400)
        }

        const usuario = await buscarUsuarioPorEmail(email)

        if (usuario) {
            const reset_token = authService.generarTokenRecupero(usuario.email, usuario._id)

            await actualizarUsuarioPorId(usuario._id, {
                reset_password_token: reset_token
            })

            await authService.enviarMailRecupero(usuario.email, reset_token)
        }

        return response.status(200).json({
            ok: true,
            message: "Si el correo está registrado, te enviaremos un enlace para restablecer tu contraseña"
        })
    }

    async resetPassword(request, response) {
        const { reset_token } = request.params
        const { password } = request.body || {}

        if (!validarStringRequerido(reset_token)) {
            throw new ServerError("Token de recuperación requerido", 400)
        }
        if (!validarStringRequerido(password)) {
            throw new ServerError("El campo password es requerido", 400)
        }
        if (password.length < 8) {
            throw new ServerError("La contraseña debe tener al menos 8 caracteres", 400)
        }

        let datos_token

        try {
            datos_token = jwt.verify(
                reset_token,
                ENVIRONMENT.JWT_SECRET_KEY
            )
        } catch (error) {
            if (
                error instanceof jwt.JsonWebTokenError ||
                error instanceof jwt.TokenExpiredError ||
                error instanceof jwt.NotBeforeError
            ) {
                throw new ServerError("Token de recuperación inválido o expirado", 401)
            }
            throw error
        }

        if (datos_token.type !== 'password-reset') {
            throw new ServerError("Token de recuperación inválido", 401)
        }

        const usuario = await buscarUsuarioPorId(datos_token.id)

        if (!usuario) {
            throw new ServerError("Usuario no encontrado", 404)
        }

        if (!usuario.reset_password_token || usuario.reset_password_token !== reset_token) {
            throw new ServerError("El enlace de recuperación ya fue utilizado o es inválido", 401)
        }

        const contraseniaEncriptada = await bcrypt.hash(password, 12)

        await actualizarUsuarioPorId(usuario._id, {
            password: contraseniaEncriptada,
            reset_password_token: null
        })

        return response.status(200).json({
            ok: true,
            message: "Contraseña actualizada correctamente"
        })
    }
}

const authController = new AuthController()
export default authController