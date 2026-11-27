<script setup lang="ts">
import { extraerMensajeError, type PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Secciones y tarjetas | Panel Admin' })

interface SeccionContenidoAdmin {
  nav: string
  eyebrow: string | null
  titulo: string
  lead: string | null
  id_dt_archivo_imagen: number | null
  imagen_url: string | null
  imagen?: string | null
  imagen_alt: string | null
  nota: string | null
}

interface SeccionAdmin {
  id: number
  slug: string
  nombre: string
  orden: number
  activo: boolean
  contenido: SeccionContenidoAdmin | null
}

interface TarjetaAdmin {
  id_dt_tarjeta: number
  id_ct_seccion: number
  titulo: string
  texto: string
  icono: string | null
  badge: string | null
  fecha_evento: string | null
  id_dt_archivo_imagen: number | null
  imagen_url: string | null
  imagen?: string | null
  orden: number
  activo: boolean
}

const api = useAdminApi()
const secciones = ref<SeccionAdmin[]>([])
const seccionActivaId = ref<number | null>(null)
const tarjetas = ref<TarjetaAdmin[]>([])
const verPapeleraTarjetas = ref(false)
const guardandoSeccion = ref(false)
const guardandoTarjeta = ref(false)
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)

const seccionActual = computed(() => secciones.value.find(s => s.id === seccionActivaId.value) ?? null)

const formTarjetaVacia = () => ({
  id: null as number | null,
  titulo: '',
  texto: '',
  icono: 'i-lucide-sparkles',
  badge: '',
  fecha_evento: '',
  id_dt_archivo_imagen: null as number | null,
  imagen_url: null as string | null,
  imagen: null as string | null,
  activo: true,
})
const formTarjeta = reactive(formTarjetaVacia())
const mostrandoFormTarjeta = ref(false)

const cargarSecciones = async () => {
  const resp = await api.get<{ data: SeccionAdmin[] }>('/secciones')
  secciones.value = resp.data
  if (!seccionActivaId.value && secciones.value[0]) {
    seccionActivaId.value = secciones.value[0].id
  }
}

const cargarTarjetas = async () => {
  if (!seccionActivaId.value) return
  const query: Record<string, unknown> = { id_ct_seccion: seccionActivaId.value }
  if (verPapeleraTarjetas.value) query.papelera = 1
  const resp = await api.get<PaginacionAdmin<TarjetaAdmin>>('/tarjetas', query)
  tarjetas.value = resp.data
}

watch([seccionActivaId, verPapeleraTarjetas], cargarTarjetas)

onMounted(async () => {
  await cargarSecciones()
  await cargarTarjetas()
})

const guardarSeccion = async () => {
  if (!seccionActual.value?.contenido) return
  guardandoSeccion.value = true
  aviso.value = null
  error.value = null
  try {
    const s = seccionActual.value
    const c = s.contenido!
    const resp = await api.patch<{ data: SeccionAdmin }>(`/secciones/${s.id}`, {
      nombre: s.nombre,
      activo: s.activo,
      contenido: {
        nav: c.nav,
        eyebrow: c.eyebrow || null,
        titulo: c.titulo,
        lead: c.lead || null,
        id_dt_archivo_imagen: c.id_dt_archivo_imagen,
        imagen_url: c.imagen_url || null,
        imagen_alt: c.imagen_alt || null,
        nota: c.nota || null,
      },
    })
    const idx = secciones.value.findIndex(x => x.id === s.id)
    if (idx !== -1) secciones.value[idx] = resp.data
    aviso.value = `Sección «${s.slug}» actualizada.`
  } catch (err) {
    error.value = extraerMensajeError(err)
  } finally {
    guardandoSeccion.value = false
  }
}

const abrirNuevaTarjeta = () => {
  Object.assign(formTarjeta, formTarjetaVacia())
  mostrandoFormTarjeta.value = true
}

const editarTarjeta = (t: TarjetaAdmin) => {
  Object.assign(formTarjeta, {
    id: t.id_dt_tarjeta,
    titulo: t.titulo,
    texto: t.texto,
    icono: t.icono ?? '',
    badge: t.badge ?? '',
    fecha_evento: t.fecha_evento ?? '',
    id_dt_archivo_imagen: t.id_dt_archivo_imagen,
    imagen_url: t.imagen_url,
    imagen: t.imagen ?? null,
    activo: t.activo,
  })
  mostrandoFormTarjeta.value = true
}

const guardarTarjeta = async () => {
  if (!seccionActivaId.value) return
  guardandoTarjeta.value = true
  aviso.value = null
  error.value = null
  try {
    const payload = {
      id_ct_seccion: seccionActivaId.value,
      titulo: formTarjeta.titulo,
      texto: formTarjeta.texto,
      icono: formTarjeta.icono || null,
      badge: formTarjeta.badge || null,
      fecha_evento: formTarjeta.fecha_evento || null,
      id_dt_archivo_imagen: formTarjeta.id_dt_archivo_imagen,
      imagen_url: formTarjeta.imagen_url || null,
      activo: formTarjeta.activo,
    }
    if (formTarjeta.id) {
      await api.patch(`/tarjetas/${formTarjeta.id}`, payload)
      aviso.value = 'Tarjeta actualizada.'
    } else {
      await api.post('/tarjetas', payload)
      aviso.value = 'Tarjeta creada.'
    }
    mostrandoFormTarjeta.value = false
    verPapeleraTarjetas.value = false
    await cargarTarjetas()
  } catch (err) {
    error.value = extraerMensajeError(err)
  } finally {
    guardandoTarjeta.value = false
  }
}

const moverTarjeta = async (index: number, direccion: -1 | 1) => {
  const destino = index + direccion
  if (destino < 0 || destino >= tarjetas.value.length) return
  const lista = [...tarjetas.value]
  const [item] = lista.splice(index, 1)
  if (!item) return
  lista.splice(destino, 0, item)
  tarjetas.value = lista
  await api.put('/tarjetas/reordenar', { ids: lista.map(t => t.id_dt_tarjeta) })
}

const borrarTarjeta = async (id: number) => {
  await api.del(`/tarjetas/${id}`)
  await cargarTarjetas()
}

const restaurarTarjeta = async (id: number) => {
  await api.post(`/tarjetas/${id}/restaurar`)
  await cargarTarjetas()
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-serif font-bold text-[#12396d]">Secciones y tarjetas</h1>
      <p class="text-sm text-slate-500">Elige una página para editar su encabezado, imagen principal y tarjetas.</p>
    </div>

    <!-- Selector de secciones -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="s in secciones"
        :key="s.id"
        type="button"
        class="px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer"
        :class="s.id === seccionActivaId
          ? 'bg-[#174789] text-white border-[#174789]'
          : 'bg-white text-slate-700 border-slate-200 hover:border-[#174789]'"
        @click="seccionActivaId = s.id"
      >
        {{ s.contenido?.nav || s.nombre }}
      </button>
    </div>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <!-- Formulario de la sección -->
    <form v-if="seccionActual?.contenido" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4" @submit.prevent="guardarSeccion">
      <div class="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 class="font-bold text-slate-800">Encabezado de /{{ seccionActual.slug }}</h2>
          <p class="text-xs text-slate-500">El slug no se cambia porque es la URL pública.</p>
        </div>
        <label class="inline-flex items-center gap-2 text-sm text-slate-700">
          <input v-model="seccionActual.activo" type="checkbox" class="size-4">
          <span>Visible en el sitio</span>
        </label>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Texto en menú (nav)</label>
          <input v-model="seccionActual.contenido.nav" required class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Eyebrow (etiqueta superior)</label>
          <input v-model="seccionActual.contenido.eyebrow" class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
      </div>

      <div>
        <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Título principal</label>
        <input v-model="seccionActual.contenido.titulo" required class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
      </div>

      <div>
        <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Descripción (lead)</label>
        <textarea v-model="seccionActual.contenido.lead" rows="3" class="w-full rounded-lg border border-slate-300 p-3 text-sm" />
      </div>

      <AdminSelectorImagen
        v-model:archivo-id="seccionActual.contenido.id_dt_archivo_imagen"
        v-model:imagen-url="seccionActual.contenido.imagen_url"
        :imagen-resuelta="seccionActual.contenido.imagen"
        etiqueta="Imagen principal de la sección"
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Texto alternativo de imagen</label>
          <input v-model="seccionActual.contenido.imagen_alt" class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Nota editorial (al pie)</label>
          <input v-model="seccionActual.contenido.nota" class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
      </div>

      <div class="flex justify-end pt-2">
        <UButton type="submit" color="primary" :loading="guardandoSeccion">
          Guardar sección
        </UButton>
      </div>
    </form>

    <!-- Tarjetas de la sección -->
    <div v-if="seccionActual" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h2 class="font-bold text-slate-800">Tarjetas de {{ seccionActual.contenido?.nav }}</h2>
        <div class="flex gap-2">
          <UButton size="sm" :color="verPapeleraTarjetas ? 'primary' : 'neutral'" variant="outline" @click="verPapeleraTarjetas = !verPapeleraTarjetas">
            {{ verPapeleraTarjetas ? 'Ver vigentes' : 'Ver papelera' }}
          </UButton>
          <UButton size="sm" color="primary" @click="abrirNuevaTarjeta">
            + Nueva tarjeta
          </UButton>
        </div>
      </div>

      <!-- Formulario tarjeta -->
      <form v-if="mostrandoFormTarjeta" class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3" @submit.prevent="guardarTarjeta">
        <h3 class="text-sm font-bold text-slate-800">{{ formTarjeta.id ? 'Editar tarjeta' : 'Nueva tarjeta' }}</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input v-model="formTarjeta.titulo" required placeholder="Título" class="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <input v-model="formTarjeta.badge" placeholder="Etiqueta (badge)" class="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
        </div>
        <textarea v-model="formTarjeta.texto" required rows="3" placeholder="Texto de la tarjeta" class="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input v-model="formTarjeta.icono" placeholder="Icono (ej. i-lucide-book-open)" class="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <input v-model="formTarjeta.fecha_evento" type="date" class="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
        </div>
        <AdminSelectorImagen
          v-model:archivo-id="formTarjeta.id_dt_archivo_imagen"
          v-model:imagen-url="formTarjeta.imagen_url"
          :imagen-resuelta="formTarjeta.imagen"
          etiqueta="Imagen de la tarjeta (opcional)"
        />
        <div class="flex items-center justify-between pt-1">
          <label class="inline-flex items-center gap-2 text-sm">
            <input v-model="formTarjeta.activo" type="checkbox" class="size-4">
            <span>Visible</span>
          </label>
          <div class="flex gap-2">
            <UButton type="button" color="neutral" variant="outline" @click="mostrandoFormTarjeta = false">Cancelar</UButton>
            <UButton type="submit" color="primary" :loading="guardandoTarjeta">Guardar</UButton>
          </div>
        </div>
      </form>

      <!-- Lista de tarjetas -->
      <div class="divide-y divide-slate-100">
        <div v-for="(t, i) in tarjetas" :key="t.id_dt_tarjeta" class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img v-if="t.imagen" :src="t.imagen" alt="" class="w-14 h-10 rounded-lg object-cover shrink-0 bg-slate-100">
            <div class="min-w-0">
              <p class="font-semibold text-sm text-slate-800 truncate">
                {{ t.titulo }}
                <span v-if="!t.activo" class="text-[10px] ml-1 px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">Oculta</span>
              </p>
              <p class="text-xs text-slate-500 line-clamp-1">{{ t.texto }}</p>
            </div>
          </div>

          <div v-if="!verPapeleraTarjetas" class="flex items-center gap-1.5 shrink-0">
            <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-up" :disabled="i === 0" @click="moverTarjeta(i, -1)" />
            <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-down" :disabled="i === tarjetas.length - 1" @click="moverTarjeta(i, 1)" />
            <UButton size="xs" color="neutral" variant="outline" @click="editarTarjeta(t)">Editar</UButton>
            <UButton size="xs" color="error" variant="soft" @click="borrarTarjeta(t.id_dt_tarjeta)">Papelera</UButton>
          </div>
          <div v-else>
            <UButton size="xs" color="primary" @click="restaurarTarjeta(t.id_dt_tarjeta)">Restaurar</UButton>
          </div>
        </div>

        <p v-if="!tarjetas.length" class="py-6 text-center text-sm text-slate-500">
          {{ verPapeleraTarjetas ? 'No hay tarjetas en la papelera.' : 'Sin tarjetas en esta sección.' }}
        </p>
      </div>
    </div>
  </div>
</template>
