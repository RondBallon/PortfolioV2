import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  server: { watch: { ignored: ['**/.tmp/**', '**/coverage/**', '**/dist/**'] } },
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (tag) => (tag.startsWith('Tres') && tag !== 'TresCanvas') || tag === 'primitive' } } })],
})
