import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => ({
  server: mode === 'fixture' ? { hmr: false, watch: null } : {},
  plugins: [react(), tailwindcss()],
  test: { include: ['tests/**/*.test.ts'] },
}))
