<script setup lang="ts">
const {
  formulario,
  enviando,
  enviado,
  mensajeExito,
  mensajeError,
  erroresCampo,
  enviar,
  reiniciar,
} = useFormularioContacto()
</script>

<template>
  <section id="formulario" class="contact-form-section">
    <div class="contact-form-intro">
      <p class="section-label">SOLICITA INFORMES</p>
      <h2>Cuéntanos qué necesitas.</h2>
      <p>Completa tus datos para preparar tu solicitud de información.</p>
    </div>

    <form v-if="!enviado" class="school-form" @submit.prevent="enviar">
      <label>
        Nombre de madre, padre o tutor
        <input
          v-model="formulario.nombre"
          name="nombre"
          autocomplete="name"
          required
          placeholder="Nombre completo"
        >
        <span v-if="erroresCampo.nombre" class="text-xs text-red-500">{{ erroresCampo.nombre[0] }}</span>
      </label>

      <label>
        Correo electrónico
        <input
          v-model="formulario.correo"
          name="correo"
          type="email"
          autocomplete="email"
          required
          placeholder="nombre@correo.com"
        >
        <span v-if="erroresCampo.correo" class="text-xs text-red-500">{{ erroresCampo.correo[0] }}</span>
      </label>

      <label>
        Teléfono de contacto
        <input
          v-model="formulario.telefono"
          name="telefono"
          type="tel"
          autocomplete="tel"
          required
          placeholder="Número telefónico"
        >
        <span v-if="erroresCampo.telefono" class="text-xs text-red-500">{{ erroresCampo.telefono[0] }}</span>
      </label>

      <label>
        Mensaje
        <textarea
          v-model="formulario.mensaje"
          name="mensaje"
          rows="4"
          placeholder="¿Qué información deseas recibir?"
        />
        <span v-if="erroresCampo.mensaje" class="text-xs text-red-500">{{ erroresCampo.mensaje[0] }}</span>
      </label>

      <!-- Campo oculto anti-bots (honeypot): debe permanecer vacío -->
      <input
        v-model="formulario.sitio_web"
        name="sitio_web"
        type="text"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
        class="sr-only"
      >

      <div v-if="mensajeError" class="col-span-full text-sm text-red-600">
        {{ mensajeError }}
      </div>

      <UButton
        type="submit"
        color="primary"
        size="lg"
        :loading="enviando"
        trailing-icon="i-lucide-send"
      >
        Enviar mensaje
      </UButton>
    </form>

    <div v-else class="form-confirmation" role="status">
      <UIcon name="i-lucide-circle-check" class="size-8" />
      <h3>Mensaje enviado</h3>
      <p>{{ mensajeExito || 'Gracias, recibimos tu mensaje. Te responderemos lo antes posible.' }}</p>
      <button type="button" class="underlined-link" @click="reiniciar">
        Enviar otro mensaje
      </button>
    </div>
  </section>
</template>

