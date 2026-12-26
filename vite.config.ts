import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { defineConfig, type Plugin } from 'vite'

/** Модели в сборке лежат сжатыми, распаковывает их src/scene/models.ts. */
function packModels(): Plugin {
  let models = ''
  return {
    name: 'pack-models', apply: 'build',
    configResolved(c) { models = resolve(c.root, c.build.outDir, 'models') },
    closeBundle() {
      for (const f of readdirSync(models).filter((x) => x.endsWith('.glb'))) {
        writeFileSync(`${models}/${f}.gz`, gzipSync(readFileSync(`${models}/${f}`), { level: 9 }))
        rmSync(`${models}/${f}`)
      }
    },
  }
}

// base './' нужен для GitHub Pages: игра лежит не в корне домена.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [packModels()],
  build: {
    target: 'es2023',
    chunkSizeWarningLimit: 900,
    // Витрина моделей нужна только в рабочей сборке, в выпуск она не попадает.
    rollupOptions: { input: mode === 'work' ? ['index.html', 'models.html'] : ['index.html'] },
  },
}))
