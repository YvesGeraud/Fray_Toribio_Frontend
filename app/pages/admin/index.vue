<script setup lang="ts">
import type { PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Resumen | Panel Admin' })

const api = useAdminApi()
const { usuario } = useAdminAuth()

const cargando = ref(true)
const conteos = reactive({
  secciones: 0,
  portales: 0,
  slides: 0,
  archivos: 0,
  mensajesNoLeidos: 0,
})

onMounted(async () => {
  try {
    const [secciones, portales, slides, archivos, mensajes] = await Promise.all([
      api.get<{ data: unknown[] }>('/secciones'),
      api.get<PaginacionAdmin<unknown>>('/portales'),
      api.get<PaginacionAdmin<unknown>>('/slides'),
      api.get<PaginacionAdmin<unknown>>('/archivos'),
      api.get<PaginacionAdmin<unknown>>('/mensajes', { no_leidos: 1 }),
    ])
    conteos.secciones = secciones.data.length
    conteos.portales = portales.meta?.total ?? portales.data.length
    conteos.slides = slides.meta?.total ?? slides.data.length
    conteos.archivos = archivos.meta?.total ?? archivos.data.length
    conteos.mensajesNoLeidos = mensajes.meta?.total ?? mensajes.data.length
  } finally {
    cargando.value = false
  }
})

const tarjetas = computed(() => [
  { titulo: 'Secciones', valor: conteos.secciones, to: '/admin/secciones', icon: 'i-lucide-layers' },
  { titulo: 'Portales', valor: conteos.portales, to: '/admin/portales', icon: 'i-lucide-external-link' },
  { titulo: 'Slides inicio', valor: conteos.slides, to: '/admin/slides', icon: 'i-lucide-presentation' },
  { titulo: 'Archivos', valor: conteos.archivos, to: '/admin/archivos', icon: 'i-lucide-folder-open' },
  { titulo: 'Mensajes sin leer', valor: conteos.mensajesNoLeidos, to: '/admin/contacto', icon: 'i-lucide-mail', destacado: conteos.mensajesNoLeidos > 0 },
])
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-serif font-bold text-[#12396d]">
        Hola, {{ usuario?.nombre || 'Administrador' }}
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Desde aquí puedes actualizar el contenido del sitio, subir imágenes y revisar mensajes de contacto.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <NuxtLink
        v-for="t in tarjetas"
        :key="t.titulo"
        :to="t.to"
        class="p-5 rounded-2xl bg-white border transition-all hover:shadow-md"
        :class="t.destacado ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200'"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider">{{ t.titulo }}</span>
          <UIcon :name="t.icon" class="size-4" />
        </div>
        <p class="text-3xl font-bold text-[#12396d]">
          {{ cargando ? '—' : t.valor }}
        </p>
      </NuxtLink>
    </div>

    <div class="p-6 rounded-2xl bg-white border border-slate-200 space-y-2">
      <h2 class="font-bold text-slate-800">Notas rápidas</h2>
      <ul class="text-sm text-slate-600 space-y-1 list-disc pl-5">
        <li>Ningún elemento se borra de forma permanente: todo pasa a la <strong>papelera</strong> y se puede restaurar.</li>
        <li>Los cambios en el sitio público se reflejan en un máximo de 60 segundos (caché ISR).</li>
        <li>Para recibir los mensajes del formulario en tu correo, configura <code>contacto.correo_destino</code> en <NuxtLink to="/admin/ajustes" class="text-[#174789] underline">Ajustes</NuxtLink>.</li>
      </ul>
    </div>
  </div>
</template>
