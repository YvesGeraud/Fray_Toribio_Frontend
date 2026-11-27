import type { UsuarioAdmin } from '~/types/admin'

export const useAdminAuth = () => {
  const usuario = useState<UsuarioAdmin | null>('admin-usuario', () => null)
  const verificado = useState<boolean>('admin-verificado', () => false)
  const api = useAdminApi()

  const cargarUsuario = async (forzar = false): Promise<UsuarioAdmin | null> => {
    if (verificado.value && !forzar) return usuario.value

    try {
      const resp = await api.get<{ data: UsuarioAdmin }>('/auth/me')
      usuario.value = resp.data
    } catch {
      usuario.value = null
    } finally {
      verificado.value = true
    }

    return usuario.value
  }

  const iniciarSesion = async (correo: string, password: string): Promise<UsuarioAdmin> => {
    await api.asegurarCsrf()
    const resp = await api.post<{ data: UsuarioAdmin }>('/auth/login', { correo, password })
    usuario.value = resp.data
    verificado.value = true
    return resp.data
  }

  const cerrarSesion = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      usuario.value = null
      verificado.value = true
      await navigateTo('/admin/login')
    }
  }

  return {
    usuario,
    verificado,
    cargarUsuario,
    iniciarSesion,
    cerrarSesion,
  }
}
