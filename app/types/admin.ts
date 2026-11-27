export interface UsuarioAdmin {
  id: number
  nombre: string
  correo: string
  roles: string[]
}

export interface ArchivoAdmin {
  id: number
  url: string
  nombre_original: string
  mime: string
  tamano: number
  ancho: number | null
  alto: number | null
  alt: string | null
  fecha_in: string
  fecha_del: string | null
}

export interface AjusteAdmin {
  clave: string
  grupo: string
  tipo: 'texto' | 'numero' | 'booleano' | 'json' | 'archivo'
  valor: string | number | boolean | Record<string, unknown> | null
  publico: boolean
}

export interface PaginacionAdmin<T> {
  data: T[]
  meta?: {
    current_page: number
    last_page: number
    total: number
  }
}

export interface ErrorApiAdmin {
  statusCode?: number
  data?: {
    message?: string
    errors?: Record<string, string[]>
  }
}

export function extraerMensajeError(error: unknown, respaldo = 'Ocurrió un error al guardar.'): string {
  const err = error as ErrorApiAdmin
  if (err?.statusCode === 429) {
    return 'Demasiados intentos seguidos. Espera un minuto antes de volver a intentar.'
  }
  const errores = err?.data?.errors
  if (errores) {
    const primero = Object.values(errores)[0]?.[0]
    if (primero) return primero
  }
  return err?.data?.message || respaldo
}
