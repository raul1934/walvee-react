import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: true,
    // This can help in some containerized environments
    fs: {
      strict: false
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    extensions: ['.mjs', '.js', '.jsx', '.ts', '.tsx', '.json']
  },
  optimizeDeps: {
    // Explicitly include the problematic dependency to ensure it's pre-bundled.
    include: ['@react-google-maps/api'],
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
})