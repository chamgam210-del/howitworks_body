import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { localOptions } from './scripts/milo-server.mjs'

export default defineConfig({
  base: './',
  server: localOptions('dev'),
  preview: localOptions('preview'),
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
    // Keep the large, stable renderer cacheable when lessons change.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]build[\\/]/ }],
        },
      },
    },
  },
})
