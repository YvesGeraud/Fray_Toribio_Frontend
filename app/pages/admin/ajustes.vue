<script setup lang="ts">
import { extraerMensajeError, type AjusteAdmin } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
})

useHead({ title: 'Ajustes | Panel Admin' })

const api = useAdminApi()
const ajustes = ref<AjusteAdmin[]>([])
const cargando = ref(true)
const guardando = ref<string | null>(null)
const aviso = ref<string | null>(null)
const error = ref<string | null>(null)

const cargar = async () => {
  cargando.value = true
  try {
    const resp = await api.get<{ data: AjusteAdmin[] }>('/ajustes')
    ajustes.value = resp.data
  } catch (err) {
    error.value = extraerMensajeError(err, 'No se pudieron cargar los ajustes.')
  } finally {
    cargando.value = false
  }
}

onMounted(cargar)

const guardar = async (ajuste: AjusteAdmin) => {
  guardando.value = ajuste.clave
  aviso.value = null
  error.value = null
  try {
    const valor = ajuste.valor === '' ? null : ajuste.valor
    const resp = await api.put<{ data: AjusteAdmin }>(`/ajustes/${encodeURIComponent(ajuste.clave)}`, { valor })
    ajuste.valor = resp.data.valor
    aviso.value = `Ajuste «${ajuste.clave}» guardado.`
  } catch (err) {
    error.value = extraerMensajeError(err)
  } finally {
    guardando.value = null
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-serif font-bold text-[#12396d]">Ajustes del sitio</h1>
      <p class="text-sm text-slate-500">Configuración general del sistema. Los ajustes públicos se exponen en <code>/api/v1/ajustes</code>.</p>
    </div>

    <p v-if="aviso" class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2">{{ aviso }}</p>
    <p v-if="error" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{{ error }}</p>

    <div v-if="cargando" class="text-sm text-slate-500">Cargando ajustes...</div>

    <div v-else class="space-y-3">
      <div v-for="a in ajustes" :key="a.clave" class="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-end gap-4">
        <div class="flex-1 space-y-1.5">
          <div class="flex items-center gap-2">
            <code class="text-xs font-bold text-[#12396d]">{{ a.clave }}</code>
            <span class="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full" :class="a.publico ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">
              {{ a.publico ? 'Público' : 'Privado' }}
            </span>
            <span class="text-[10px] text-slate-400">{{ a.tipo }}</span>
          </div>

          <input
            v-if="a.tipo === 'texto' || a.tipo === 'numero'"
            v-model="a.valor"
            :type="a.tipo === 'numero' ? 'number' : 'text'"
            placeholder="(vacío)"
            class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm"
          >

          <label v-else-if="a.tipo === 'booleano'" class="inline-flex items-center gap-2 text-sm text-slate-700 pt-1">
            <input v-model="a.valor" type="checkbox" class="size-4">
            <span>Activado</span>
          </label>

          <div v-else-if="a.tipo === 'archivo'" class="space-y-1">
            <input
              v-model.number="a.valor"
              type="number"
              min="1"
              placeholder="ID de archivo (ver Biblioteca de archivos)"
              class="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm"
            >
            <p class="text-[11px] text-slate-500">Pega el #ID de un archivo subido en la Biblioteca (o deja vacío).</p>
          </div>
        </div>

        <UButton color="primary" :loading="guardando === a.clave" @click="guardar(a)">
          Guardar
        </UButton>
      </div>
    </div>
  </div>
</template>
