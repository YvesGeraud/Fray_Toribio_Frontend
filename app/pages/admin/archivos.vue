<script setup lang="ts">
import { extraerMensajeError, type ArchivoAdmin, type PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Archivos | Panel Admin' })

const api = useAdminApi()
const archivos = ref<ArchivoAdmin[]>([])
const verPapelera = ref(false)
const cargando = ref(false)
const subiendo = ref(false)
const arrastrando = ref(false)
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)

const cargar = async () => {
  cargando.value = true
  error.value = null
  try {
    const resp = await api.get<PaginacionAdmin<ArchivoAdmin>>('/archivos', verPapelera.value ? { papelera: 1 } : undefined)
    archivos.value = resp.data
  } catch (err) {
    error.value = extraerMensajeError(err, 'No se pudieron cargar los archivos.')
  } finally {
    cargando.value = false
  }
}

watch(verPapelera, cargar)
onMounted(cargar)

const subirLista = async (files: FileList | null) => {
  if (!files?.length) return
  subiendo.value = true
  error.value = null
  aviso.value = null
  try {
    for (const file of Array.from(files)) {
      const fd = new FormData()
      fd.append('archivo', file)
      await api.post('/archivos', fd)
    }
    aviso.value = 'Archivo(s) subidos correctamente.'
    verPapelera.value = false
    await cargar()
  } catch (err) {
    error.value = extraerMensajeError(err, 'Error al subir el archivo.')
  } finally {
    subiendo.value = false
  }
}

const onDrop = (e: DragEvent) => {
  arrastrando.value = false
  subirLista(e.dataTransfer?.files ?? null)
}

const onSelect = (e: Event) => {
  const input = e.target as HTMLInputElement
  subirLista(input.files)
  input.value = ''
}

const guardarAlt = async (archivo: ArchivoAdmin) => {
  try {
    await api.patch(`/archivos/${archivo.id}`, { alt: archivo.alt || null })
    aviso.value = 'Texto alternativo actualizado.'
  } catch (err) {
    error.value = extraerMensajeError(err)
  }
}

const enviarPapelera = async (id: number) => {
  try {
    await api.del(`/archivos/${id}`)
    await cargar()
  } catch (err) {
    error.value = extraerMensajeError(err)
  }
}

const restaurar = async (id: number) => {
  try {
    await api.post(`/archivos/${id}/restaurar`)
    await cargar()
  } catch (err) {
    error.value = extraerMensajeError(err)
  }
}

const copiarUrl = async (url: string) => {
  await navigator.clipboard.writeText(url)
  aviso.value = 'URL copiada al portapapeles.'
}

const formatoTamano = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-serif font-bold text-[#12396d]">Biblioteca de archivos</h1>
        <p class="text-sm text-slate-500">JPG, PNG, WebP, GIF y PDF hasta 10 MB. Se guardan con nombre hash seguro.</p>
      </div>
      <div class="flex gap-2">
        <UButton :color="verPapelera ? 'neutral' : 'primary'" :variant="verPapelera ? 'outline' : 'solid'" @click="verPapelera = false">
          Vigentes
        </UButton>
        <UButton :color="verPapelera ? 'primary' : 'neutral'" :variant="verPapelera ? 'solid' : 'outline'" @click="verPapelera = true">
          Papelera
        </UButton>
      </div>
    </div>

    <!-- Zona de subida -->
    <div
      v-if="!verPapelera"
      class="border-2 border-dashed rounded-2xl p-8 text-center transition-colors relative bg-white"
      :class="arrastrando ? 'border-[#174789] bg-blue-50/40' : 'border-slate-300 hover:border-[#174789]'"
      @dragover.prevent="arrastrando = true"
      @dragleave.prevent="arrastrando = false"
      @drop.prevent="onDrop"
    >
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
        class="absolute inset-0 opacity-0 cursor-pointer"
        :disabled="subiendo"
        @change="onSelect"
      >
      <UIcon name="i-lucide-upload-cloud" class="size-10 mx-auto text-[#174789] mb-2" />
      <p class="text-sm font-semibold text-slate-800">
        {{ subiendo ? 'Subiendo archivo(s)...' : 'Haz clic o arrastra imágenes / PDFs aquí' }}
      </p>
      <p class="text-xs text-slate-500 mt-1">No se permiten archivos SVG ni ejecutables.</p>
    </div>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <div v-if="cargando" class="text-sm text-slate-500">Cargando archivos...</div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="a in archivos" :key="a.id" class="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
        <div class="aspect-video bg-slate-100 flex items-center justify-center overflow-hidden">
          <img v-if="a.mime.startsWith('image/')" :src="a.url" :alt="a.alt || a.nombre_original" class="w-full h-full object-cover">
          <div v-else class="text-center p-4 text-slate-500">
            <UIcon name="i-lucide-file-text" class="size-10 mx-auto mb-1" />
            <span class="text-xs font-mono">{{ a.mime }}</span>
          </div>
        </div>

        <div class="p-4 space-y-3 flex-1 flex flex-col justify-between">
          <div class="space-y-1">
            <p class="text-sm font-semibold text-slate-800 truncate" :title="a.nombre_original">{{ a.nombre_original }}</p>
            <p class="text-xs text-slate-500">
              #{{ a.id }} · {{ formatoTamano(a.tamano) }}
              <span v-if="a.ancho && a.alto"> · {{ a.ancho }}×{{ a.alto }}</span>
            </p>
          </div>

          <div v-if="!verPapelera" class="space-y-2">
            <input
              v-model="a.alt"
              type="text"
              placeholder="Texto alternativo (alt)"
              class="w-full h-8 rounded-md border border-slate-300 px-2.5 text-xs"
              @blur="guardarAlt(a)"
            >
            <div class="flex gap-2">
              <UButton size="xs" color="neutral" variant="outline" class="flex-1" @click="copiarUrl(a.url)">
                Copiar URL
              </UButton>
              <UButton size="xs" color="error" variant="soft" @click="enviarPapelera(a.id)">
                Papelera
              </UButton>
            </div>
          </div>

          <div v-else>
            <UButton size="xs" color="primary" block @click="restaurar(a.id)">
              Restaurar archivo
            </UButton>
          </div>
        </div>
      </div>

      <p v-if="!archivos.length" class="col-span-full text-center text-sm text-slate-500 py-10 bg-white rounded-2xl border border-slate-200">
        {{ verPapelera ? 'La papelera está vacía.' : 'Aún no has subido archivos.' }}
      </p>
    </div>
  </div>
</template>
