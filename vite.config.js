import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: { target: 'es2022', outDir: 'dist-android' },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
