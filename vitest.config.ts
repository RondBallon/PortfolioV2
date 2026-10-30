import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
    clearMocks: true,
    // Limiter les processus jsdom pour éviter les pics de processeur et de mémoire sur les machines modestes et en CI.
    maxWorkers: 2,
    testTimeout: 15000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/main.ts'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: { perFile: true, statements: 90, branches: 85, functions: 85, lines: 90 },
    },
  },
}))
