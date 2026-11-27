import type { SlideItem } from '~/components/blocks/CarouselBanner.vue'
import type { DatoContactoPublico } from '~/types/contacto'
import type { PortalEscolar } from '~/types/portal'
import type { RespuestaApiLaravel } from '~/types/seccion'

export const servicioContenido = {
  async obtenerPortales(): Promise<PortalEscolar[]> {
    const config = useRuntimeConfig()
    try {
      const respuesta = await $fetch<RespuestaApiLaravel<PortalEscolar[]>>(
        `${config.public.apiBase}/portales`,
      )
      return respuesta.data
    } catch (error) {
      console.error('Error al obtener portales desde Laravel API:', error)
      return []
    }
  },

  async obtenerSlides(): Promise<SlideItem[]> {
    const config = useRuntimeConfig()
    try {
      const respuesta = await $fetch<RespuestaApiLaravel<SlideItem[]>>(
        `${config.public.apiBase}/slides`,
      )
      return respuesta.data
    } catch (error) {
      console.error('Error al obtener slides desde Laravel API:', error)
      return []
    }
  },

  async obtenerDatosContacto(): Promise<DatoContactoPublico[]> {
    const config = useRuntimeConfig()
    try {
      const respuesta = await $fetch<RespuestaApiLaravel<DatoContactoPublico[]>>(
        `${config.public.apiBase}/contacto/datos`,
      )
      return respuesta.data
    } catch (error) {
      console.error('Error al obtener datos de contacto desde Laravel API:', error)
      return []
    }
  },

  async obtenerAjustes(): Promise<Record<string, unknown>> {
    const config = useRuntimeConfig()
    try {
      const respuesta = await $fetch<RespuestaApiLaravel<Record<string, unknown>>>(
        `${config.public.apiBase}/ajustes`,
      )
      return respuesta.data
    } catch (error) {
      console.error('Error al obtener ajustes desde Laravel API:', error)
      return {}
    }
  },
}
