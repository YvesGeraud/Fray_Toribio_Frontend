<script setup lang="ts">
import { extraerMensajeError, type PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Carrusel inicio | Panel Admin' })

interface SlideAdmin {
  id_dt_slide: number
  badge: string | null
  titulo: string
  subtitulo: string | null
  id_dt_archivo_imagen: number | null
  imagen_url: string | null
  imagen?: string | null
  cta_texto: string | null
  cta_enlace: string | null
  publicar_desde: string | null
  publicar_hasta: string | null
  orden: number
  activo: boolean
}

const api = useAdminApi()
const slides = ref<SlideAdmin[]>([])
const verPapelera = ref(false)
const mostrandoForm = ref(false)
const guardando = ref(false)
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)

const formVacio = () => ({
  id: null as number | null,
  badge: '',
  titulo: '',
  subtitulo: '',
  id_dt_archivo_imagen: null as number | null,
  imagen_url: null as string | null,
  imagen: null as string | null,
  cta_texto: '',
  cta_enlace: '',
  publicar_desde: '',
  publicar_hasta: '',
  activo: true,
})
const form = reactive(formVacio())

const cargar = async () => {
  const resp = await api.get<PaginacionAdmin<SlideAdmin>>('/slides', verPapelera.value ? { papelera: 1 } : undefined)
  slides.value = resp.data
}

watch(verPapelera, cargar)
onMounted(cargar)

const abrirNuevo = () => {
  Object.assign(form, formVacio())
  mostrandoForm.value = true
}

const editar = (s: SlideAdmin) => {
  Object.assign(form, {
    id: s.id_dt_slide,
    badge: s.badge ?? '',
    titulo: s.titulo,
    subtitulo: s.subtitulo ?? '',
    id_dt_archivo_imagen: s.id_dt_archivo_imagen,
    imagen_url: s.imagen_url,
    imagen: s.imagen ?? null,
    cta_texto: s.cta_texto ?? '',
    cta_enlace: s.cta_enlace ?? '',
    publicar_desde: s.publicar_desde ? s.publicar_desde.slice(0, 10) : '',
    publicar_hasta: s.publicar_hasta ? s.publicar_hasta.slice(0, 10) : '',
    activo: s.activo,
  })
  mostrandoForm.value = true
}

const guardar = async () => {
  guardando.value = true
  aviso.value = null
  error.value = null
  try {
    const payload = {
      badge: form.badge || null,
      titulo: form.titulo,
      subtitulo: form.subtitulo || null,
      id_dt_archivo_imagen: form.id_dt_archivo_imagen,
      imagen_url: form.imagen_url || null,
      cta_texto: form.cta_texto || null,
      cta_enlace: form.cta_enlace || null,
      publicar_desde: form.publicar_desde || null,
      publicar_hasta: form.publicar_hasta || null,
      activo: form.activo,
    }
    if (form.id) {
      await api.patch(`/slides/${form.id}`, payload)
      aviso.value = 'Slide actualizado.'
    } else {
      await api.post('/slides', payload)
      aviso.value = 'Slide creado.'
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
  if (dest < 0 || dest >= slides.value.length) return
  const lista = [...slides.value]
  const [item] = lista.splice(index, 1)
  if (!item) return
  lista.splice(dest, 0, item)
  slides.value = lista
  await api.put('/slides/reordenar', { ids: lista.map(s => s.id_dt_slide) })
}

const borrar = async (id: number) => {
  await api.del(`/slides/${id}`)
  await cargar()
}

const restaurar = async (id: number) => {
  await api.post(`/slides/${id}/restaurar`)
  await cargar()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-serif font-bold text-[#12396d]">Carrusel de avisos (Inicio)</h1>
        <p class="text-sm text-slate-500">Convocatorias y anuncios destacados con vigencia opcional.</p>
      </div>
      <div class="flex gap-2">
        <UButton color="neutral" variant="outline" @click="verPapelera = !verPapelera">
          {{ verPapelera ? 'Ver vigentes' : 'Papelera' }}
        </UButton>
        <UButton color="primary" @click="abrirNuevo">+ Nuevo slide</UButton>
      </div>
    </div>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <form v-if="mostrandoForm" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4" @submit.prevent="guardar">
      <h2 class="font-bold text-slate-800">{{ form.id ? 'Editar slide' : 'Nuevo slide' }}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input v-model="form.titulo" required placeholder="Título del aviso" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.badge" placeholder="Etiqueta (ej. Convocatoria Abierta)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.cta_texto" placeholder="Texto del botón (ej. Ver requisitos)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <input v-model="form.cta_enlace" placeholder="Enlace (/admisiones o https://...)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <div>
          <label class="block text-[11px] text-slate-500 mb-1">Publicar desde (opcional)</label>
          <input v-model="form.publicar_desde" type="date" class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
        <div>
          <label class="block text-[11px] text-slate-500 mb-1">Publicar hasta (opcional)</label>
          <input v-model="form.publicar_hasta" type="date" class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
      </div>
      <textarea v-model="form.subtitulo" rows="2" placeholder="Subtítulo" class="w-full rounded-lg border border-slate-300 p-3 text-sm" />
      <AdminSelectorImagen
        v-model:archivo-id="form.id_dt_archivo_imagen"
        v-model:imagen-url="form.imagen_url"
        :imagen-resuelta="form.imagen"
        etiqueta="Imagen del slide"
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
      <div v-for="(s, i) in slides" :key="s.id_dt_slide" class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <img v-if="s.imagen" :src="s.imagen" alt="" class="w-20 h-12 rounded-lg object-cover bg-slate-100 shrink-0">
          <div class="min-w-0">
            <p class="font-semibold text-sm text-slate-800 truncate">{{ s.titulo }}</p>
            <p class="text-xs text-slate-500 truncate">{{ s.subtitulo }}</p>
          </div>
        </div>
        <div v-if="!verPapelera" class="flex items-center gap-1.5 shrink-0">
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-up" :disabled="i === 0" @click="mover(i, -1)" />
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-down" :disabled="i === slides.length - 1" @click="mover(i, 1)" />
          <UButton size="xs" color="neutral" variant="outline" @click="editar(s)">Editar</UButton>
          <UButton size="xs" color="error" variant="soft" @click="borrar(s.id_dt_slide)">Papelera</UButton>
        </div>
        <UButton v-else size="xs" color="primary" @click="restaurar(s.id_dt_slide)">Restaurar</UButton>
      </div>
    </div>
  </div>
</template>
