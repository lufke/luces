import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      // Whether to polyfill `node:` protocol imports.
      protocolImports: true,
    }),
  ],
  resolve: {
    alias: {
      random: path.resolve(__dirname, 'node_modules/random/index.js'),
    },
  },
  server: {
    host: true,
    proxy: {
      '/ewelink-api': {
        target: 'https://us-api.coolkit.cc:8080/api',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ewelink-api/, ''),
        secure: false,
      },
      '/bridge-api': {
        target: process.env.BRIDGE_TARGET || 'http://knil.local:8765',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/bridge-api/, ''),
        secure: false,
      },
    },
  }
})
