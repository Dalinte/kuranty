import { defineConfig } from 'vite'

// base './' нужен для GitHub Pages: игра лежит не в корне домена.
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __WAVE2__: JSON.stringify(!!process.env.WAVE2), __WAVE3__: JSON.stringify(!!process.env.WAVE3) },
  build: {
    target: 'es2023',
    chunkSizeWarningLimit: 900,
    // Витрина моделей нужна только в рабочей сборке, в выпуск она не попадает.
    rollupOptions: { input: mode === 'work' ? ['index.html', 'models.html'] : ['index.html'] },
  },
}))
