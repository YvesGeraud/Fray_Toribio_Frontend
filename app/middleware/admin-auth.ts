export default defineNuxtRouteMiddleware(async (to) => {
  const { cargarUsuario } = useAdminAuth()
  const usuario = await cargarUsuario()

  if (to.path === '/admin/login') {
    if (usuario) return navigateTo('/admin')
    return
  }

  if (!usuario) {
    return navigateTo('/admin/login')
  }
})
