import type { DatosFormularioContacto, RespuestaFormularioContacto } from '~/types/contacto'

interface ErrorFetchLaravel {
  statusCode?: number
  data?: {
    message?: string
    errors?: Record<string, string[]>
  }
}

export const servicioContacto = {
  /**
   * Envía la solicitud de contacto a la API de Laravel.
   */
  async enviarMensaje(datosFormulario: DatosFormularioContacto): Promise<RespuestaFormularioContacto> {
    const config = useRuntimeConfig()
    try {
      return await $fetch<RespuestaFormularioContacto>(`${config.public.apiBase}/contacto`, {
        method: 'POST',
        body: datosFormulario,
      })
    } catch (error: unknown) {
      const err = error as ErrorFetchLaravel
      if (err?.statusCode === 429) {
        return {
          exito: false,
          mensaje: 'Has enviado varios mensajes seguidos. Espera un minuto antes de intentar de nuevo.',
        }
      }

      return {
        exito: false,
        mensaje: err?.data?.message || 'Error al enviar el mensaje. Intenta más tarde.',
        errores: err?.data?.errors,
      }
    }
  },
}
