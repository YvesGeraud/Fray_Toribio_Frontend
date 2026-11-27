<script setup lang="ts">
import { extraerMensajeError, type ArchivoAdmin, type PaginacionAdmin } from '~/types/admin'

const props = defineProps<{
  archivoId: number | null
  imagenUrl: string | null
  imagenResuelta?: string | null
  etiqueta?: string
}>()

const emit = defineEmits<{
  'update:archivoId': [value: number | null]
  'update:imagenUrl': [value: string | null]
}>()

const api = useAdminApi()
const abierto = ref(false)
const subiendo = ref(false)
const error = ref<string | null>(null)
const biblioteca = ref<ArchivoAdmin[]>([])
const urlManual = ref(props.imagenUrl ?? '')
const previewSubido = ref<string | null>(null)

watch(() => props.imagenUrl, (v) => {
  urlManual.value = v ?? ''
})

const vistaPrevia = computed(() => previewSubido.value || props.imagenResuelta || props.imagenUrl || null)

const cargarBiblioteca = async () => {
  const resp = await api.get<PaginacionAdmin<ArchivoAdmin>>('/archivos')
  biblioteca.value = resp.data.filter(a => a.mime.startsWith('image/'))
}

const abrirBiblioteca = async () => {
  abierto.value = true
  await cargarBiblioteca()
}

const seleccionarArchivo = (archivo: ArchivoAdmin) => {
  previewSubido.value = archivo.url
  emit('update:archivoId', archivo.id)
  abierto.value = false
}

const subirNuevo = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  subiendo.value = true
  error.value = null
  try {
    const fd = new FormData()
    fd.append('archivo', file)
    const resp = await api.post<{ data: ArchivoAdmin }>('/archivos', fd)
    previewSubido.value = resp.data.url
    emit('update:archivoId', resp.data.id)
  } catch (err) {
    error.value = extraerMensajeError(err, 'No se pudo subir la imagen.')
  } finally {
    subiendo.value = false
    input.value = ''
  }
}

const aplicarUrl = () => {
  previewSubido.value = null
  emit('update:archivoId', null)
  emit('update:imagenUrl', urlManual.value.trim() || null)
}

const quitarImagen = () => {
  previewSubido.value = null
  urlManual.value = ''
  emit('update:archivoId', null)
  emit('update:imagenUrl', null)
}
</script>

<template>
  <div class="space-y-2">
    <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
      {{ etiqueta || 'Imagen' }}
    </label>

    <div class="flex flex-col sm:flex-row gap-3 items-start p-3 rounded-xl border border-slate-200 bg-slate-50/70">
      <div class="w-28 h-20 rounded-lg overflow-hidden bg-slate-200 border border-slate-200 shrink-0 flex items-center justify-center">
        <img v-if="vistaPrevia" :src="vistaPrevia" alt="Vista previa" class="w-full h-full object-cover">
        <UIcon v-else name="i-lucide-image" class="size-6 text-slate-400" />
      </div>

      <div class="flex-1 min-w-0 space-y-2 w-full">
        <div class="flex flex-wrap gap-2">
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#174789] text-white text-xs font-semibold cursor-pointer hover:bg-[#12396d]">
            <UIcon name="i-lucide-upload" class="size-3.5" />
            <span>{{ subiendo ? 'Subiendo...' : 'Subir imagen' }}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" :disabled="subiendo" @change="subirNuevo">
          </label>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
            @click="abrirBiblioteca"
          >
            <UIcon name="i-lucide-folder-open" class="size-3.5" />
            <span>Elegir de biblioteca</span>
          </button>

          <button
            v-if="vistaPrevia"
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-red-600 hover:bg-red-50 cursor-pointer"
            @click="quitarImagen"
          >
            Quitar
          </button>
        </div>

        <div class="flex gap-2">
          <input
            v-model="urlManual"
            type="text"
            placeholder="O pega una URL (https://... o /images/...)"
            class="flex-1 h-8 rounded-md border border-slate-300 bg-white px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#174789]"
            @change="aplicarUrl"
          >
        </div>

        <p v-if="archivoId" class="text-[11px] text-emerald-700">
          Usando archivo subido #{{ archivoId }} (tiene prioridad sobre la URL).
        </p>
        <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
      </div>
    </div>

    <!-- Modal biblioteca -->
    <div v-if="abierto" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" @click.self="abierto = false">
      <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[80vh] flex flex-col overflow-hidden shadow-xl">
        <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 class="font-bold text-slate-800">Biblioteca de imágenes</h3>
          <button type="button" class="p-1 text-slate-500 hover:text-slate-800 cursor-pointer" @click="abierto = false">
            <UIcon name="i-lucide-x" class="size-5" />
          </button>
        </div>
        <div class="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            v-for="img in biblioteca"
            :key="img.id"
            type="button"
            class="group rounded-xl overflow-hidden border border-slate-200 hover:border-[#174789] text-left cursor-pointer"
            @click="seleccionarArchivo(img)"
          >
            <div class="aspect-square bg-slate-100 overflow-hidden">
              <img :src="img.url" :alt="img.alt || img.nombre_original" class="w-full h-full object-cover group-hover:scale-105 transition-transform">
            </div>
            <p class="p-2 text-[11px] text-slate-700 truncate">{{ img.nombre_original }}</p>
          </button>
          <p v-if="!biblioteca.length" class="col-span-full text-center text-sm text-slate-500 py-8">
            Aún no hay imágenes subidas. Usa "Subir imagen" para agregar la primera.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
