<script setup lang="ts">
import { servicioContenido } from '~/services/contenido.servicio'

const { data: datosContacto } = await useAsyncData('datos-contacto', () => servicioContenido.obtenerDatosContacto())

const mapa = computed(() => datosContacto.value?.find(d => d.tipo === 'mapa'))
const direccion = computed(() => datosContacto.value?.find(d => d.tipo === 'direccion'))
const enlaceMapa = computed(
  () => mapa.value?.enlace || 'https://www.google.com/maps/search/?api=1&query=Colegio+Fray+Toribio+de+Benavente+Xicohtzinco+Tlaxcala',
)
</script>

<template>
  <section class="location-panel">
    <div>
      <p class="section-label">UBICACIÓN</p>
      <h2>Xicohtzinco,<br><em>Tlaxcala.</em></h2>
      <p>{{ direccion?.valor || 'La dirección y el mapa se actualizarán con la ubicación confirmada por la institución.' }}</p>
    </div>
    <a
      class="map-placeholder"
      :href="enlaceMapa"
      target="_blank"
      rel="noopener noreferrer"
    >
      <UIcon name="i-lucide-map" class="size-8" />
      <span>{{ mapa?.etiqueta || 'Buscar el colegio en Google Maps' }}</span>
      <UIcon name="i-lucide-arrow-up-right" class="size-4" />
    </a>
  </section>
</template>
