import type { NitroFetchOptions, NitroFetchRequest } from 'nitropack'

/**
 * Cliente HTTP para /api/v1/admin con Laravel Sanctum SPA:
 * envía cookies HttpOnly (credentials: 'include') y el token XSRF-TOKEN en cada escritura.
 */
export const useAdminApi = () => {
  const config = useRuntimeConfig()
  const baseAdmin = `${config.public.apiBase}/admin`
  const apiOrigin = config.public.apiOrigin

  const asegurarCsrf = async () => {
    await $fetch(`${apiOrigin}/sanctum/csrf-cookie`, {
      credentials: 'include',
    })
  }

  const leerXsrf = (): string | null => {
    if (!import.meta.client) return null
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
    return match?.[1] ? decodeURIComponent(match[1]) : null
  }

  const peticion = async <T>(
    ruta: string,
    opciones: NitroFetchOptions<NitroFetchRequest> = {},
  ): Promise<T> => {
    const metodo = String(opciones.method ?? 'GET').toUpperCase()
    const esEscritura = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(metodo)

    let xsrf = leerXsrf()
    if (esEscritura && !xsrf) {
      await asegurarCsrf()
      xsrf = leerXsrf()
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(opciones.headers as Record<string, string> | undefined),
    }

    if (esEscritura && xsrf) {
      headers['X-XSRF-TOKEN'] = xsrf
    }

    const url = ruta.startsWith('/') ? `${baseAdmin}${ruta}` : `${baseAdmin}/${ruta}`

    return await $fetch<T>(url, {
      ...opciones,
      credentials: 'include',
      headers,
    })
  }

  return {
    asegurarCsrf,
    peticion,
    get: <T>(ruta: string, query?: Record<string, unknown>) =>
      peticion<T>(ruta, { method: 'GET', query }),
    post: <T>(ruta: string, body?: BodyInit | Record<string, unknown> | null) =>
      peticion<T>(ruta, { method: 'POST', body }),
    put: <T>(ruta: string, body?: Record<string, unknown>) =>
      peticion<T>(ruta, { method: 'PUT', body }),
    patch: <T>(ruta: string, body?: Record<string, unknown>) =>
      peticion<T>(ruta, { method: 'PATCH', body }),
    del: <T>(ruta: string) =>
      peticion<T>(ruta, { method: 'DELETE' }),
  }
}
