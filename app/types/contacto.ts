export interface DatosFormularioContacto {
  nombre: string
  correo: string
  telefono: string
  mensaje: string
  /** Campo honeypot anti-bots: siempre vacío para personas reales. */
  sitio_web?: string
}

export interface RespuestaFormularioContacto {
  exito: boolean
  mensaje: string
  errores?: Record<string, string[]>
}

export interface DatoContactoPublico {
  tipo: string
  tipo_nombre: string
  icono: string | null
  etiqueta: string | null
  valor: string
  enlace: string | null
}
