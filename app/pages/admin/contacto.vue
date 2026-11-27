<script setup lang="ts">
import { extraerMensajeError, type PaginacionAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Contacto y mensajes | Panel Admin' })

interface MensajeAdmin {
  id_dt_mensaje_contacto: number
  nombre: string
  correo: string
  telefono: string | null
  mensaje: string
  leido_en: string | null
  fecha_in: string
}

interface TipoContactoAdmin {
  id_ct_tipo_contacto: number
  clave: string
  nombre: string
}

interface DatoContactoAdmin {
  id_dt_dato_contacto: number
  id_ct_tipo_contacto: number
  etiqueta: string | null
  valor: string
  enlace: string | null
  activo: boolean
}

const api = useAdminApi()
const pestana = ref<'mensajes' | 'datos'>('mensajes')
const soloNoLeidos = ref(false)
const verPapelera = ref(false)
const mensajes = ref<MensajeAdmin[]>([])
const tipos = ref<TipoContactoAdmin[]>([])
const datos = ref<DatoContactoAdmin[]>([])
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)

const formDato = reactive({
  id: null as number | null,
  id_ct_tipo_contacto: 0,
  etiqueta: '',
  valor: '',
  enlace: '',
  activo: true,
})
const mostrandoFormDato = ref(false)

const cargarMensajes = async () => {
  const query: Record<string, unknown> = {}
  if (soloNoLeidos.value) query.no_leidos = 1
  if (verPapelera.value) query.papelera = 1
  const resp = await api.get<PaginacionAdmin<MensajeAdmin>>('/mensajes', query)
  mensajes.value = resp.data
}

const cargarDatos = async () => {
  const [t, d] = await Promise.all([
    api.get<PaginacionAdmin<TipoContactoAdmin>>('/tipos-contacto'),
    api.get<PaginacionAdmin<DatoContactoAdmin>>('/datos-contacto'),
  ])
  tipos.value = t.data
  datos.value = d.data
}

watch([soloNoLeidos, verPapelera], cargarMensajes)
onMounted(async () => {
  await Promise.all([cargarMensajes(), cargarDatos()])
})

const alternarLeido = async (m: MensajeAdmin) => {
  const nuevoEstado = !m.leido_en
  await api.patch(`/mensajes/${m.id_dt_mensaje_contacto}/leido`, { leido: nuevoEstado })
  await cargarMensajes()
}

const borrarMensaje = async (id: number) => {
  await api.del(`/mensajes/${id}`)
  await cargarMensajes()
}

const restaurarMensaje = async (id: number) => {
  await api.post(`/mensajes/${id}/restaurar`)
  await cargarMensajes()
}

const nombreTipo = (id: number) => tipos.value.find(t => t.id_ct_tipo_contacto === id)?.nombre ?? '—'

const abrirNuevoDato = () => {
  Object.assign(formDato, {
    id: null,
    id_ct_tipo_contacto: tipos.value[0]?.id_ct_tipo_contacto ?? 0,
    etiqueta: '',
    valor: '',
    enlace: '',
    activo: true,
  })
  mostrandoFormDato.value = true
}

const editarDato = (d: DatoContactoAdmin) => {
  Object.assign(formDato, {
    id: d.id_dt_dato_contacto,
    id_ct_tipo_contacto: d.id_ct_tipo_contacto,
    etiqueta: d.etiqueta ?? '',
    valor: d.valor,
    enlace: d.enlace ?? '',
    activo: d.activo,
  })
  mostrandoFormDato.value = true
}

const guardarDato = async () => {
  aviso.value = null
  error.value = null
  try {
    const payload = {
      id_ct_tipo_contacto: formDato.id_ct_tipo_contacto,
      etiqueta: formDato.etiqueta || null,
      valor: formDato.valor,
      enlace: formDato.enlace || null,
      activo: formDato.activo,
    }
    if (formDato.id) {
      await api.patch(`/datos-contacto/${formDato.id}`, payload)
      aviso.value = 'Dato de contacto actualizado.'
    } else {
      await api.post('/datos-contacto', payload)
      aviso.value = 'Dato de contacto creado.'
    }
    mostrandoFormDato.value = false
    await cargarDatos()
  } catch (err) {
    error.value = extraerMensajeError(err)
  }
}

const borrarDato = async (id: number) => {
  await api.del(`/datos-contacto/${id}`)
  await cargarDatos()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-serif font-bold text-[#12396d]">Contacto y mensajes</h1>
        <p class="text-sm text-slate-500">Revisa los mensajes recibidos y edita los canales de contacto publicados.</p>
      </div>
      <div class="flex gap-2">
        <UButton :color="pestana === 'mensajes' ? 'primary' : 'neutral'" :variant="pestana === 'mensajes' ? 'solid' : 'outline'" @click="pestana = 'mensajes'">
          Bandeja de mensajes
        </UButton>
        <UButton :color="pestana === 'datos' ? 'primary' : 'neutral'" :variant="pestana === 'datos' ? 'solid' : 'outline'" @click="pestana = 'datos'">
          Datos de contacto
        </UButton>
      </div>
    </div>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <!-- Bandeja de mensajes -->
    <div v-if="pestana === 'mensajes'" class="space-y-4">
      <div class="flex flex-wrap gap-3 items-center">
        <label class="inline-flex items-center gap-2 text-sm text-slate-700">
          <input v-model="soloNoLeidos" type="checkbox" class="size-4">
          <span>Solo no leídos</span>
        </label>
        <UButton size="xs" color="neutral" variant="outline" @click="verPapelera = !verPapelera">
          {{ verPapelera ? 'Ver bandeja' : 'Ver papelera' }}
        </UButton>
      </div>

      <div class="space-y-3">
        <div
          v-for="m in mensajes"
          :key="m.id_dt_mensaje_contacto"
          class="bg-white rounded-2xl border p-5 space-y-2"
          :class="m.leido_en ? 'border-slate-200' : 'border-[#174789]/40 bg-blue-50/20'"
        >
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p class="font-bold text-slate-800">
                {{ m.nombre }}
                <span v-if="!m.leido_en" class="ml-2 text-[10px] uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Nuevo</span>
              </p>
              <p class="text-xs text-slate-500">
                {{ m.correo }} <span v-if="m.telefono">· {{ m.telefono }}</span> · {{ m.fecha_in }}
              </p>
            </div>
            <div v-if="!verPapelera" class="flex gap-2">
              <UButton size="xs" color="neutral" variant="outline" @click="alternarLeido(m)">
                {{ m.leido_en ? 'Marcar no leído' : 'Marcar leído' }}
              </UButton>
              <UButton size="xs" color="error" variant="soft" @click="borrarMensaje(m.id_dt_mensaje_contacto)">
                Papelera
              </UButton>
            </div>
            <UButton v-else size="xs" color="primary" @click="restaurarMensaje(m.id_dt_mensaje_contacto)">Restaurar</UButton>
          </div>
          <p class="text-sm text-slate-700 whitespace-pre-line pt-1">{{ m.mensaje }}</p>
        </div>

        <p v-if="!mensajes.length" class="text-center text-sm text-slate-500 py-10 bg-white rounded-2xl border border-slate-200">
          No hay mensajes para mostrar.
        </p>
      </div>
    </div>

    <!-- Datos de contacto -->
    <div v-else class="space-y-4">
      <div class="flex justify-end">
        <UButton color="primary" @click="abrirNuevoDato">+ Nuevo dato de contacto</UButton>
      </div>

      <form v-if="mostrandoFormDato" class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3" @submit.prevent="guardarDato">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select v-model.number="formDato.id_ct_tipo_contacto" required class="h-10 rounded-lg border border-slate-300 px-3 text-sm bg-white">
            <option v-for="t in tipos" :key="t.id_ct_tipo_contacto" :value="t.id_ct_tipo_contacto">{{ t.nombre }}</option>
          </select>
          <input v-model="formDato.etiqueta" placeholder="Etiqueta (ej. Teléfono escolar)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
          <input v-model="formDato.valor" required placeholder="Valor (ej. 246 123 4567)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
          <input v-model="formDato.enlace" placeholder="Enlace opcional (tel:, mailto:, https://...)" class="h-10 rounded-lg border border-slate-300 px-3 text-sm">
        </div>
        <div class="flex items-center justify-between">
          <label class="inline-flex items-center gap-2 text-sm">
            <input v-model="formDato.activo" type="checkbox" class="size-4">
            <span>Visible</span>
          </label>
          <div class="flex gap-2">
            <UButton type="button" color="neutral" variant="outline" @click="mostrandoFormDato = false">Cancelar</UButton>
            <UButton type="submit" color="primary">Guardar</UButton>
          </div>
        </div>
      </form>

      <div class="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        <div v-for="d in datos" :key="d.id_dt_dato_contacto" class="p-4 flex items-center justify-between gap-4">
          <div>
            <span class="text-[10px] font-bold uppercase text-[#174789]">{{ nombreTipo(d.id_ct_tipo_contacto) }}</span>
            <p class="font-semibold text-sm text-slate-800">{{ d.etiqueta || d.valor }}</p>
            <p class="text-xs text-slate-500">{{ d.valor }}</p>
          </div>
          <div class="flex gap-2">
            <UButton size="xs" color="neutral" variant="outline" @click="editarDato(d)">Editar</UButton>
            <UButton size="xs" color="error" variant="soft" @click="borrarDato(d.id_dt_dato_contacto)">Papelera</UButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
