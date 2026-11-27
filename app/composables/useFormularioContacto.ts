import { servicioContacto } from '~/services/contacto.servicio'
import type { DatosFormularioContacto } from '~/types/contacto'

const estadoInicial: DatosFormularioContacto = {
  nombre: '',
  correo: '',
  telefono: '',
  mensaje: '',
  sitio_web: '',
}

export const useFormularioContacto = () => {
  const formulario = reactive<DatosFormularioContacto>({ ...estadoInicial })
  const enviando = ref(false)
  const enviado = ref(false)
  const mensajeExito = ref<string | null>(null)
  const mensajeError = ref<string | null>(null)
  const erroresCampo = ref<Record<string, string[]>>({})

  const enviar = async () => {
    enviando.value = true
    mensajeError.value = null
    mensajeExito.value = null
    erroresCampo.value = {}

    try {
      const respuesta = await servicioContacto.enviarMensaje(formulario)
      if (respuesta.exito) {
        enviado.value = true
        mensajeExito.value = respuesta.mensaje
      } else {
        mensajeError.value = respuesta.mensaje
        if (respuesta.errores) {
          erroresCampo.value = respuesta.errores
        }
      }
    } catch {
      mensajeError.value = 'Ocurrió un error inesperado. Intenta de nuevo.'
    } finally {
      enviando.value = false
    }
  }

  const reiniciar = () => {
    Object.assign(formulario, estadoInicial)
    enviado.value = false
    mensajeExito.value = null
    mensajeError.value = null
    erroresCampo.value = {}
  }

  return {
    formulario,
    enviando,
    enviado,
    mensajeExito,
    mensajeError,
    erroresCampo,
    enviar,
    reiniciar,
  }
}
