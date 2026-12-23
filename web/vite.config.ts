import {fileURLToPath} from 'node:url'
import react from '@vitejs/plugin-react'
import {defineConfig, loadEnv} from 'vite'

const SERVER_DIR = fileURLToPath(new URL('../server', import.meta.url))

export default defineConfig(({mode}) => {
  const {PORT = '4310'} = loadEnv(mode, SERVER_DIR, 'PORT')

  return {
    plugins: [react()],
    resolve: {
      tsconfigPaths: true
    },
    server: {
      host: '127.0.0.1',
      port: 4311,
      strictPort: true,
      proxy: {
        '/api': `http://127.0.0.1:${PORT}`
      }
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true
    }
  }
})
