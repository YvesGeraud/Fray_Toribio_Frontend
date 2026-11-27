<script setup lang="ts">
import { extraerMensajeError, type PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Galería | Panel Admin' })

interface CategoriaAdmin {
  id_ct_categoria_galeria: number
  nombre: string
}

interface SeccionSimple {
  id: number
  slug: string
  nombre: string
}

interface FotoAdmin {
  id_dt_galeria: number
  id_ct_seccion: number
  id_ct_categoria_galeria: number
  titulo: string
  id_dt_archivo_imagen: number | null
  imagen_url: string | null
  imagen?: string | null
  orden: number
  activo: boolean
}

const api = useAdminApi()
const fotos = ref<FotoAdmin[]>([])
const categorias = ref<CategoriaAdmin[]>([])
const secciones = ref<SeccionSimple[]>([])
const verPapelera = ref(false)
const nuevaCategoria = ref('')
const guardando = ref(false)
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)
const mostrandoForm = ref(false)

const formVacio = () => ({
  id: null as number | null,
  id_ct_seccion: secciones.value.find(s => s.slug === 'vida-escolar')?.id ?? secciones.value[0]?.id ?? 0,
  id_ct_categoria_galeria: categorias.value[0]?.id_ct_categoria_galeria ?? 0,
  titulo: '',
  id_dt_archivo_imagen: null as number | null,
  imagen_url: null as string | null,
  imagen: null as string | null,
  activo: true,
})
const form = reactive(formVacio())

const cargar = async () => {
  const [f, c, s] = await Promise.all([
    api.get<PaginacionAdmin<FotoAdmin>>('/galeria', verPapelera.value ? { papelera: 1 } : undefined),
    api.get<PaginacionAdmin<CategoriaAdmin>>('/categorias-galeria'),
    api.get<{ data: SeccionSimple[] }>('/secciones'),
  ])
  fotos.value = f.data
  categorias.value = c.data
  secciones.value = s.data
}

watch(verPapelera, cargar)
onMounted(cargar)

const nombreCategoria = (id: number) => categorias.value.find(c => c.id_ct_categoria_galeria === id)?.nombre ?? '—'

const crearCategoria = async () => {
  if (!nuevaCategoria.value.trim()) return
  error.value = null
  try {
    await api.post('/categorias-galeria', { nombre: nuevaCategoria.value.trim() })
    nuevaCategoria.value = ''
    aviso.value = 'Categoría agregada.'
    await cargar()
  } catch (err) {
    error.value = extraerMensajeError(err)
  }
}

const abrirNueva = () => {
  Object.assign(form, formVacio())
  mostrandoForm.value = true
}

const editar = (f: FotoAdmin) => {
  Object.assign(form, {
    id: f.id_dt_galeria,
    id_ct_seccion: f.id_ct_seccion,
    id_ct_categoria_galeria: f.id_ct_categoria_galeria,
    titulo: f.titulo,
    id_dt_archivo_imagen: f.id_dt_archivo_imagen,
    imagen_url: f.imagen_url,
    imagen: f.imagen ?? null,
    activo: f.activo,
  })
  mostrandoForm.value = true
}

const guardar = async () => {
  guardando.value = true
  aviso.value = null
  error.value = null
  try {
    const payload = {
      id_ct_seccion: form.id_ct_seccion,
      id_ct_categoria_galeria: form.id_ct_categoria_galeria,
      titulo: form.titulo,
      id_dt_archivo_imagen: form.id_dt_archivo_imagen,
      imagen_url: form.imagen_url || null,
      activo: form.activo,
    }
    if (form.id) {
      await api.patch(`/galeria/${form.id}`, payload)
      aviso.value = 'Foto actualizada.'
    } else {
      await api.post('/galeria', payload)
      aviso.value = 'Foto agregada a la galería.'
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

const borrar = async (id: number) => {
  await api.del(`/galeria/${id}`)
  await cargar()
}

const restaurar = async (id: number) => {
  await api.post(`/galeria/${id}/restaurar`)
  await cargar()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-serif font-bold text-[#12396d]">Galería fotográfica</h1>
        <p class="text-sm text-slate-500">Administra las fotografías de Vida escolar y sus categorías.</p>
      </div>
      <div class="flex gap-2">
        <UButton color="neutral" variant="outline" @click="verPapelera = !verPapelera">
          {{ verPapelera ? 'Ver vigentes' : 'Papelera' }}
        </UButton>
        <UButton color="primary" @click="abrirNueva">+ Nueva foto</UButton>
      </div>
    </div>

    <!-- Categorías rápidas -->
    <form class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3" @submit.prevent="crearCategoria">
      <span class="text-xs font-bold uppercase text-slate-500">Categorías:</span>
      <span v-for="c in categorias" :key="c.id_ct_categoria_galeria" class="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
        {{ c.nombre }}
      </span>
      <div class="flex gap-2 ml-auto">
        <input v-model="nuevaCategoria" placeholder="Nueva categoría..." class="h-8 rounded-lg border border-slate-300 px-2.5 text-xs">
        <UButton type="submit" size="xs" color="neutral" variant="outline">Agregar</UButton>
      </div>
    </form>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <form v-if="mostrandoForm" class="bg-white rounded-2xl border border-slate-200 p-5 space-y-4" @submit.prevent="guardar">
      <h2 class="font-bold text-slate-800">{{ form.id ? 'Editar foto' : 'Nueva foto' }}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input v-model="form.titulo" required placeholder="Título de la foto" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        <select v-model.number="form.id_ct_categoria_galeria" required class="h-10 rounded-lg border border-slate-300 px-3 text-sm bg-white">
          <option v-for="c in categorias" :key="c.id_ct_categoria_galeria" :value="c.id_ct_categoria_galeria">{{ c.nombre }}</option>
        </select>
        <select v-model.number="form.id_ct_seccion" required class="h-10 rounded-lg border border-slate-300 px-3 text-sm bg-white">
          <option v-for="s in secciones" :key="s.id" :value="s.id">{{ s.nombre }}</option>
        </select>
      </div>
      <AdminSelectorImagen
        v-model:archivo-id="form.id_dt_archivo_imagen"
        v-model:imagen-url="form.imagen_url"
        :imagen-resuelta="form.imagen"
        etiqueta="Fotografía"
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

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="f in fotos" :key="f.id_dt_galeria" class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div class="aspect-video bg-slate-100">
          <img v-if="f.imagen" :src="f.imagen" :alt="f.titulo" class="w-full h-full object-cover">
        </div>
        <div class="p-4 space-y-2">
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#174789]">{{ nombreCategoria(f.id_ct_categoria_galeria) }}</span>
          <p class="font-semibold text-sm text-slate-800">{{ f.titulo }}</p>
          <div v-if="!verPapelera" class="flex gap-2 pt-1">
            <UButton size="xs" color="neutral" variant="outline" class="flex-1" @click="editar(f)">Editar</UButton>
            <UButton size="xs" color="error" variant="soft" @click="borrar(f.id_dt_galeria)">Papelera</UButton>
          </div>
          <UButton v-else size="xs" color="primary" block @click="restaurar(f.id_dt_galeria)">Restaurar</UButton>
        </div>
      </div>
    </div>
  </div>
</template>
