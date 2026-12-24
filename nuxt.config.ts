export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxthub/core',
    'nuxt-csurf',
    '@pinia/nuxt',
    '@nuxtjs/i18n'
  ],

  components: [
    { path: '~/components/ui', prefix: 'App' },
    { path: '~/components/editor', prefix: 'Editor' }
  ],

  devtools: {
    enabled: true
  },

  app: {
    head: {
      script: [
        {
          src: 'https://analytics.runablejs.com/script.js',
          'data-website-id': '2b8dc84f-0688-477d-ac4c-cf150a2467ef'
        },
        {
          src: 'https://analytics.runablejs.com/recorder.js',
          'data-website-id': '2b8dc84f-0688-477d-ac4c-cf150a2467ef'
        }
      ]
    }
  },

  css: ['~/assets/css/main.css', '@xyflow/vue/style.css'],

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    },
    experimental: {
      componentDetection: true
    }
  },

  runtimeConfig: {
    databaseUrl: ''
  },

  compatibilityDate: '2026-06-30',

  hub: {
    blob: true
  },

  vite: {
    optimizeDeps: {
      include: ['@nuxt/ui > prosemirror-state']
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  i18n: {
    defaultLocale: 'fr',
    strategy: 'no_prefix',
    locales: [
      { code: 'en', name: 'English', file: 'en.json' },
      { code: 'fr', name: 'Français', file: 'fr.json' }
    ]
  },

  pinia: {
    storesDirs: ['./stores/**']
  }
});
