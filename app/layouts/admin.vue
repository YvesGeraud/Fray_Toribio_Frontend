<script setup lang="ts">
const route = useRoute()
const { usuario, cerrarSesion } = useAdminAuth()
const menuAbierto = ref(false)

const enlacesContenido = [
  { label: 'Resumen', to: '/admin', icon: 'i-lucide-layout-dashboard' },
  { label: 'Secciones y tarjetas', to: '/admin/secciones', icon: 'i-lucide-layers' },
  { label: 'Galería', to: '/admin/galeria', icon: 'i-lucide-images' },
  { label: 'Portales', to: '/admin/portales', icon: 'i-lucide-external-link' },
  { label: 'Carrusel inicio', to: '/admin/slides', icon: 'i-lucide-presentation' },
  { label: 'Contacto y mensajes', to: '/admin/contacto', icon: 'i-lucide-mail' },
]

const enlacesSistema = [
  { label: 'Archivos', to: '/admin/archivos', icon: 'i-lucide-folder-open' },
  { label: 'Ajustes', to: '/admin/ajustes', icon: 'i-lucide-settings' },
]

const esActivo = (to: string) => (to === '/admin' ? route.path === '/admin' : route.path.startsWith(to))
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex">
    <!-- Sidebar escritorio -->
    <aside class="hidden lg:flex lg:flex-col w-64 bg-[#12396d] text-white shrink-0">
      <div class="p-5 border-b border-white/10 flex items-center gap-3">
        <img src="/images/escudo.jpeg" alt="Escudo" class="w-9 h-9 rounded-lg object-contain bg-white p-0.5">
        <div class="min-w-0">
          <p class="font-bold text-sm truncate">Panel Admin</p>
          <p class="text-[11px] text-white/70 truncate">Fray Toribio</p>
        </div>
      </div>

      <nav class="flex-1 p-3 space-y-6 overflow-y-auto">
        <div>
          <p class="px-3 text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Contenido</p>
          <ul class="space-y-1">
            <li v-for="item in enlacesContenido" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="esActivo(item.to) ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'"
              >
                <UIcon :name="item.icon" class="size-4 shrink-0" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <p class="px-3 text-[10px] font-bold uppercase tracking-widest text-white/50 mb-2">Sistema</p>
          <ul class="space-y-1">
            <li v-for="item in enlacesSistema" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="esActivo(item.to) ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'"
              >
                <UIcon :name="item.icon" class="size-4 shrink-0" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>

      <div class="p-4 border-t border-white/10 space-y-2 text-xs">
        <div class="text-white/80 truncate" :title="usuario?.correo">
          <strong class="block text-white truncate">{{ usuario?.nombre }}</strong>
          <span class="text-white/60 truncate block">{{ usuario?.correo }}</span>
        </div>
        <div class="flex items-center gap-2 pt-1">
          <NuxtLink to="/" target="_blank" class="flex-1 text-center py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors">
            Ver sitio
          </NuxtLink>
          <button
            type="button"
            class="flex-1 py-1.5 rounded-md bg-red-500/20 hover:bg-red-500/35 text-red-100 transition-colors cursor-pointer"
            @click="cerrarSesion"
          >
            Salir
          </button>
        </div>
      </div>
    </aside>

    <!-- Contenido principal -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Barra móvil -->
      <header class="lg:hidden bg-[#12396d] text-white px-4 py-3 flex items-center justify-between">
        <span class="font-bold text-sm">Panel Admin · Fray Toribio</span>
        <button type="button" class="p-1.5 rounded-lg bg-white/10" @click="menuAbierto = !menuAbierto">
          <UIcon :name="menuAbierto ? 'i-lucide-x' : 'i-lucide-menu'" class="size-5" />
        </button>
      </header>

      <div v-if="menuAbierto" class="lg:hidden bg-[#12396d] text-white px-4 pb-4 space-y-1">
        <NuxtLink
          v-for="item in [...enlacesContenido, ...enlacesSistema]"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
          :class="esActivo(item.to) ? 'bg-white/15' : 'text-white/80'"
          @click="menuAbierto = false"
        >
          <UIcon :name="item.icon" class="size-4" />
          <span>{{ item.label }}</span>
        </NuxtLink>
        <button type="button" class="w-full text-left px-3 py-2 text-sm text-red-200" @click="cerrarSesion">
          Cerrar sesión
        </button>
      </div>

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
