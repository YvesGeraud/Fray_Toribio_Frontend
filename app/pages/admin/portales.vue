<script setup lang="ts">
import { extraerMensajeError, type PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Portales | Panel Admin' })

interface PortalAdmin {
  id_dt_portal: number
  slug: string
  titulo: string
  subtitulo: string | null
  descripcion: string
  categoria: string | null
  badge: string | null
  url: string
  id_dt_archivo_imagen: number | null
  imagen_url: string | null
  imagen?: string | null
  imagen_alt: string | null
  texto_enlace: string
  orden: number
  activo: boolean
}

const api = useAdminApi()
const portales = ref<PortalAdmin[]>([])
const verPapelera = ref(false)
const guardando = ref(false)
const mostrandoForm = ref(false)
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)

const formVacio = () => ({
  id: null as number | null,
  slug: '',
  titulo: '',
  subtitulo: '',
  descripcion: '',
  categoria: '',
  badge: '',
  url: '',
  id_dt_archivo_imagen: null as number | null,
  imagen_url: null as string | null,
  imagen: null as string | null,
  imagen_alt: '',
  texto_enlace: 'Acceder al portal',
  activo: true,
})
const form = reactive(formVacio())

const cargar = async () => {
  const resp = await api.get<PaginacionAdmin<PortalAdmin>>('/portales', verPapelera.value ? { papelera: 1 } : undefined)
  portales.value = resp.data
}

watch(verPapelera, cargar)
onMounted(cargar)

const abrirNuevo = () => {
  Object.assign(form, formVacio())
  mostrandoForm.value = true
}

const editar = (p: PortalAdmin) => {
  Object.assign(form, {
    id: p.id_dt_portal,
    slug: p.slug,
    titulo: p.titulo,
    subtitulo: p.subtitulo ?? '',
    descripcion: p.descripcion,
    categoria: p.categoria ?? '',
    badge: p.badge ?? '',
    url: p.url,
    id_dt_archivo_imagen: p.id_dt_archivo_imagen,
    imagen_url: p.imagen_url,
    imagen: p.imagen ?? null,
    imagen_alt: p.imagen_alt ?? '',
    texto_enlace: p.texto_enlace,
    activo: p.activo,
  })
  mostrandoForm.value = true
}

const guardar = async () => {
  guardando.value = true
  aviso.value = null
  error.value = null
  try {
    const payload = {
      slug: form.slug,
      titulo: form.titulo,
      subtitulo: form.subtitulo || null,
      descripcion: form.descripcion,
      categoria: form.categoria || null,
      badge: form.badge || null,
      url: form.url,
      id_dt_archivo_imagen: form.id_dt_archivo_imagen,
      imagen_url: form.imagen_url || null,
      imagen_alt: form.imagen_alt || null,
      texto_enlace: form.texto_enlace,
      activo: form.activo,
    }
    if (form.id) {
      await api.patch(`/portales/${form.id}`, payload)
      aviso.value = 'Portal actualizado.'
    } else {
      await api.post('/portales', payload)
      aviso.value = 'Portal creado.'
    }
    mostrandoForm.value = false
    verPapelera.value = false
    await cargar()
  } catch (err) {
    error.value = extraerMensajeError(err)
  } finally {
    guardando.value = false
  }
}

const mover = async (index: number, dir: -1 | 1) => {
  const dest = index + dir
  if (dest < 0 || dest >= portales.value.length) return
  const lista = [...portales.value]
  const [item] = lista.splice(index, 1)
  if (!item) return
  lista.splice(dest, 0, item)
  portales.value = lista
  await api.put('/portales/reordenar', { ids: lista.map(p => p.id_dt_portal) })
}

const borrar = async (id: number) => {
  await api.del(`/portales/${id}`)
  await cargar()
}

const restaurar = async (id: number) => {
  try {
    await api.post(`/portales/${id}/restaurar`)
    await cargar()
  } catch (err) {
    error.value = extraerMensajeError(err)
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-serif font-bold text-[#12396d]">Portales escolares</h1>
        <p class="text-sm text-slate-500">Enlaces oficiales mostrados en Inicio y en /portales.</p>
      </div>
      <div class="flex gap-2">
        <UButton color="neutral" variant="outline" @click="verPapelera = !verPapelera">
          {{ verPapelera ? 'Ver vigentes' : 'Papelera' }}
        </UButton>
        <UButton color="primary" @click="abrirNuevo">+ Nuevo portal</UButton>
      </div>
    </div>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <form v-if="mostrandoForm" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4" @submit.prevent="guardar">
      <h2 class="font-bold text-slate-800">{{ form.id ? 'Editar portal' : 'Nuevo portal' }}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input v-model="form.slug" required placeholder="Slug (ej. control-escolar)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.titulo" required placeholder="Título" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.subtitulo" placeholder="Subtítulo" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.url" required type="url" placeholder="https://..." class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.categoria" placeholder="Categoría" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.badge" placeholder="Badge" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.texto_enlace" required placeholder="Texto del botón" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.imagen_alt" placeholder="Alt de la imagen" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
      </div>
      <textarea v-model="form.descripcion" required rows="3" placeholder="Descripción" class="w-full rounded-lg border border-slate-300 p-3 text-sm" />
      <AdminSelectorImagen
        v-model:archivo-id="form.id_dt_archivo_imagen"
        v-model:imagen-url="form.imagen_url"
        :imagen-resuelta="form.imagen"
        etiqueta="Imagen del portal"
      />
      <div class="flex items-center justify-between">
        <label class="inline-flex items-center gap-2 text-sm">
          <input v-model="form.activo" type="checkbox" class="size-4">
          <span>Visible</span>
        </label>
        <div class="flex gap-2">
          <UButton type="button" color="neutral" variant="outline" @click="mostrandoForm = false">Cancelar</UButton>
          <UButton type="submit" color="primary" :loading="guardando">Guardar</UButton>
        </div>
      </div>
    </form>

    <div class="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
      <div v-for="(p, i) in portales" :key="p.id_dt_portal" class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <img v-if="p.imagen" :src="p.imagen" alt="" class="w-16 h-11 rounded-lg object-cover bg-slate-100 shrink-0">
          <div class="min-w-0">
            <p class="font-semibold text-sm text-slate-800 truncate">{{ p.titulo }}</p>
            <p class="text-xs text-slate-500 truncate">{{ p.url }}</p>
          </div>
        </div>
        <div v-if="!verPapelera" class="flex items-center gap-1.5 shrink-0">
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-up" :disabled="i === 0" @click="mover(i, -1)" />
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-down" :disabled="i === portales.length - 1" @click="mover(i, 1)" />
          <UButton size="xs" color="neutral" variant="outline" @click="editar(p)">Editar</UButton>
          <UButton size="xs" color="error" variant="soft" @click="borrar(p.id_dt_portal)">Papelera</UButton>
        </div>
        <UButton v-else size="xs" color="primary" @click="restaurar(p.id_dt_portal)">Restaurar</UButton>
      </div>
    </div>
  </div>
</template>
