import type { PaginaSeccion, RespuestaApiLaravel } from '~/types/seccion'

interface SeccionNav {
  slug: string
  nav: string
}

export const servicioSecciones = {
  /**
   * Obtiene la información de una sección por su slug desde la API de Laravel.
   */
  async obtenerPorSlug(slug: string): Promise<PaginaSeccion | null> {
    const config = useRuntimeConfig()
    try {
      const respuesta = await $fetch<RespuestaApiLaravel<PaginaSeccion>>(
        `${config.public.apiBase}/secciones/${encodeURIComponent(slug)}`,
      )
      return respuesta.data
    } catch (error: unknown) {
      const status = (error as { statusCode?: number; response?: { status?: number } })?.statusCode
        ?? (error as { response?: { status?: number } })?.response?.status
      if (status !== 404) {
        console.error(`Error al obtener la sección ${slug} desde Laravel API:`, error)
      }
      return null
    }
  },

  /**
   * Lista todos los slugs disponibles en el orden configurado.
   */
  async obtenerTodosLosSlugs(): Promise<string[]> {
    const config = useRuntimeConfig()
    try {
      const respuesta = await $fetch<RespuestaApiLaravel<SeccionNav[]>>(
        `${config.public.apiBase}/secciones`,
      )
      return respuesta.data.map(s => s.slug)
    } catch (error) {
      console.error('Error al listar secciones desde Laravel API:', error)
      return []
    }
  },
}
