export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  modules: ['@nuxt/ui', '@nuxt/eslint'],
  css: ['~/assets/css/main.css'],

  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],

  runtimeConfig: {
    public: {
      // Base de la API versionada (público y admin)
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000/api/v1',
      // Origen del backend sin /api/v1 (para /sanctum/csrf-cookie del panel admin)
      apiOrigin: process.env.NUXT_PUBLIC_API_ORIGIN || 'http://localhost:8000',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es-MX' },
      title: 'Colegio Fray Toribio de Benavente | Secundaria General',
      meta: [
        { name: 'description', content: 'Conoce el Colegio Fray Toribio de Benavente en Xicohtzinco, Tlaxcala. Secundaria General, vida escolar e información de admisiones. CCT 29PES0084Y.' },
        { name: 'theme-color', content: '#174789' },
      ],
    },
  },
  vite: {
    optimizeDeps: {
      include: [
        'clsx',
        'tailwind-merge',
        'lucide-vue-next',
      ],
    },
  },
  nitro: {
    publicAssets: [
      {
        dir: 'public',
        maxAge: 0,
      },
    ],
    routeRules: {
      // Páginas públicas: ISR / SWR (caché de 60 s con revalidación en segundo plano)
      '/': { swr: 60 },
      '/portales': { swr: 60 },
      '/el-colegio': { swr: 60 },
      '/oferta-educativa': { swr: 60 },
      '/vida-escolar': { swr: 60 },
      '/admisiones': { swr: 60 },
      '/contacto': { swr: 60 },
      // Panel administrativo: SPA pura para cookies Sanctum sin reenvío SSR
      '/admin/**': { ssr: false },
      '/**': {
        headers: {
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Strict-Transport-Security': 'max-age=63072000',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        },
      },
    },
  },
})
