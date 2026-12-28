import crypto from "node:crypto"
import jwt from "jsonwebtoken"
import ENVIRONMENT from "../config/environment.config.js"
import mailerTransport from "../config/mailer.config.js"

class AuthService {
    generarTokenVerificacion(email, userId) {
        return jwt.sign(
            {
                email: email,
                id: userId,
                type: 'email-verification'
            },
            ENVIRONMENT.JWT_SECRET_KEY,
            {
                jwtid: crypto.randomUUID()
            }
        )
    }

    generarTokenRecupero(email, userId) {
        return jwt.sign(
            {
                email: email,
                id: userId,
                type: 'password-reset'
            },
            ENVIRONMENT.JWT_SECRET_KEY,
            {
                expiresIn: '1h',
                jwtid: crypto.randomUUID()
            }
        )
    }

    construirHtmlEmail({ titleTag, preheader, heading, bodyText, ctaText, ctaUrl, footerText }) {
        return `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>${titleTag}</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&display=swap');
                </style>
            </head>
            <body style="margin: 0; padding: 0; background-color: #f8f8f8; font-family: 'Noto Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #181818; -webkit-font-smoothing: antialiased;">
                <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
                    ${preheader}
                </div>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8f8f8; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 540px; background-color: #ffffff; border: 1px solid #dddddd; border-radius: 12px; padding: 40px 36px;">
                                <tr>
                                    <td style="padding-bottom: 28px;">
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                            <tr>
                                                <td style="vertical-align: middle; padding-right: 8px;">
                                                    <svg width="26" height="26" viewBox="0 0 122.8 122.8" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display: block;">
                                                        <path d="M25.8 77.6c0 7.1-5.8 12.9-12.9 12.9S0 84.7 0 77.6s5.8-12.9 12.9-12.9h12.9v12.9zm6.5 0c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9v32.3c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V77.6z" fill="#E01E5A" />
                                                        <path d="M45.2 25.8c-7.1 0-12.9-5.8-12.9-12.9S38.1 0 45.2 0s12.9 5.8 12.9 12.9v12.9H45.2zm0 6.5c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H12.9C5.8 58.1 0 52.3 0 45.2s5.8-12.9 12.9-12.9h32.3z" fill="#36C5F0" />
                                                        <path d="M97 45.2c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9-5.8 12.9-12.9 12.9H97V45.2zm-6.5 0c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V12.9C64.7 5.8 70.5 0 77.6 0s12.9 5.8 12.9 12.9v32.3z" fill="#2EB67D" />
                                                        <path d="M77.6 97c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9-12.9-5.8-12.9-12.9V97h12.9zm0-6.5c-7.1 0-12.9-5.8-12.9-12.9s5.8-12.9 12.9-12.9h32.3c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H77.6z" fill="#ECB22E" />
                                                    </svg>
                                                </td>
                                                <td style="vertical-align: middle;">
                                                    <span style="font-family: 'Noto Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 24px; font-weight: 800; letter-spacing: -0.04em; color: #181818; line-height: 1;">slack</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-bottom: 12px;">
                                        <h1 style="margin: 0; font-family: 'Noto Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 28px; font-weight: 700; line-height: 1.2; letter-spacing: -0.02em; color: #181818;">
                                            ${heading}
                                        </h1>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-bottom: 28px;">
                                        <p style="margin: 0; font-size: 16px; line-height: 1.55; color: #454245;">
                                            ${bodyText}
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-bottom: 28px;">
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                            <tr>
                                                <td align="center" style="background-color: #611F69; border-radius: 12px;">
                                                    <a
                                                        href="${ctaUrl}"
                                                        style="display: block; padding: 13px 24px; color: #ffffff; font-family: 'Noto Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 700; line-height: 1.2; text-align: center; text-decoration: none; border-radius: 12px;"
                                                    >
                                                        ${ctaText}
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-bottom: 24px;">
                                        <p style="margin: 0 0 6px 0; font-size: 13px; line-height: 1.45; color: #616061;">
                                            Si el botón no funciona, copia y pega este enlace en tu navegador:
                                        </p>
                                        <p style="margin: 0; font-size: 13px; line-height: 1.45; word-break: break-all;">
                                            <a href="${ctaUrl}" style="color: #1264A3; text-decoration: none;">${ctaUrl}</a>
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="border-top: 1px solid #dddddd; padding-top: 20px;">
                                        <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #616061;">
                                            ${footerText}
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `
    }

    construirHtmlMailVerificacion(verificationUrl) {
        return this.construirHtmlEmail({
            titleTag: 'Confirma tu correo electrónico en Slack',
            preheader: 'Confirma tu dirección de correo electrónico para activar tu cuenta en Slack.',
            heading: 'Confirma tu dirección de correo electrónico',
            bodyText: '¡Te damos la bienvenida a Slack! Para activar tu cuenta y comenzar a trabajar con tu equipo, confirma que esta es tu dirección de correo electrónico haciendo clic en el botón de abajo.',
            ctaText: 'Confirmar correo electrónico',
            ctaUrl: verificationUrl,
            footerText: 'Si no creaste una cuenta ni solicitaste este correo, puedes ignorar este mensaje de forma segura.'
        })
    }

    construirHtmlMailRecupero(resetUrl) {
        return this.construirHtmlEmail({
            titleTag: 'Restablece tu contraseña en Slack',
            preheader: 'Recibimos una solicitud para restablecer tu contraseña en Slack.',
            heading: 'Restablece tu contraseña',
            bodyText: 'Recibimos una solicitud para cambiar la contraseña de tu cuenta. Haz clic en el botón de abajo para elegir una nueva contraseña. Este enlace expirará en 1 hora.',
            ctaText: 'Cambiar contraseña',
            ctaUrl: resetUrl,
            footerText: 'Si no solicitaste restablecer tu contraseña, puedes ignorar este correo de forma segura; tu contraseña actual no cambiará.'
        })
    }

    async enviarMailVerificacion(email, verificationToken) {
        const verificationUrl = `${ENVIRONMENT.URL_FRONTEND}/email-verified/${verificationToken}`

        await mailerTransport.sendMail({
            to: email,
            from: ENVIRONMENT.GMAIL_USERNAME,
            subject: 'Confirma tu correo electrónico en Slack',
            html: this.construirHtmlMailVerificacion(verificationUrl)
        })
    }

    async enviarMailRecupero(email, resetToken) {
        const resetUrl = `${ENVIRONMENT.URL_FRONTEND}/reset-password/${resetToken}`

        await mailerTransport.sendMail({
            to: email,
            from: ENVIRONMENT.GMAIL_USERNAME,
            subject: 'Restablece tu contraseña en Slack',
            html: this.construirHtmlMailRecupero(resetUrl)
        })
    }
}

const authService = new AuthService()
export default authService
