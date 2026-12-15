import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === 'android' && {
      name: 'android-entry',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) =>
          html.replace(/<link[^>]*>/g, '').replace('/src/main.jsx', '/src/android/main.jsx'),
      },
    },
  ],
  build: {
    ...(mode === 'android' && { target: 'es2022' }),
    outDir: mode === 'android' ? 'dist-android' : 'dist',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
}))
