<script setup lang="ts">
import { extraerMensajeError } from '~/types/admin'

definePageMeta({
  layout: 'auth',
  middleware: 'admin-auth',
})

useHead({ title: 'Iniciar sesión | Panel Admin' })

const { iniciarSesion } = useAdminAuth()
const correo = ref('')
const password = ref('')
const cargando = ref(false)
const errorMensaje = ref<string | null>(null)

const enviar = async () => {
  cargando.value = true
  errorMensaje.value = null
  try {
    await iniciarSesion(correo.value.trim(), password.value)
    await navigateTo('/admin')
  } catch (error) {
    errorMensaje.value = extraerMensajeError(error, 'Credenciales incorrectas.')
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
    <div class="text-center space-y-2">
      <img src="/images/escudo.jpeg" alt="Escudo" class="w-14 h-14 mx-auto object-contain rounded-xl">
      <h1 class="text-2xl font-serif font-bold text-[#12396d]">Panel Administrativo</h1>
      <p class="text-sm text-slate-500">Ingresa con tu cuenta de administrador.</p>
    </div>

    <form class="space-y-4" @submit.prevent="enviar">
      <div>
        <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5" for="admin-correo">
          Correo electrónico
        </label>
        <input
          id="admin-correo"
          v-model="correo"
          type="email"
          required
          autocomplete="username"
          placeholder="director@colegio.mx"
          class="w-full h-11 rounded-lg border border-slate-300 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#174789]"
        >
      </div>

      <div>
        <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5" for="admin-password">
          Contraseña
        </label>
        <input
          id="admin-password"
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
          placeholder="••••••••••••"
          class="w-full h-11 rounded-lg border border-slate-300 px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#174789]"
        >
      </div>

      <p v-if="errorMensaje" class="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
        {{ errorMensaje }}
      </p>

      <UButton type="submit" color="primary" size="lg" block :loading="cargando">
        Entrar al panel
      </UButton>
    </form>

    <div class="text-center">
      <NuxtLink to="/" class="text-xs text-slate-500 hover:text-[#174789]">
        ← Volver al sitio público
      </NuxtLink>
    </div>
  </div>
</template>
