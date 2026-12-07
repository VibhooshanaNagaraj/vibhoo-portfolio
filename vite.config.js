import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import backendApp from './backend/src/app.js';

function backendApiPlugin() {
  const mount = (middlewares) => {
    middlewares.use((req, res, next) => {
      if (req.url && req.url.startsWith('/api')) {
        return backendApp(req, res, next);
      }
      return next();
    });
  };

  return {
    name: 'express-portfolio-backend-middleware',
    configureServer(server) {
      // In `vite dev`, when VITE_BACKEND_PROXY is enabled, proxy to standalone Express server;
      // otherwise run the same Express app directly so `/api/*` always works out of the box.
      if (!process.env.VITE_BACKEND_PROXY) {
        mount(server.middlewares);
      }
    },
    configurePreviewServer(server) {
      mount(server.middlewares);
    }
  };
}

export default defineConfig({
  plugins: [react(), backendApiPlugin()],
  server: process.env.VITE_BACKEND_PROXY
    ? {
        proxy: {
          '/api': {
            target: process.env.VITE_BACKEND_PROXY,
            changeOrigin: true
          }
        }
      }
    : undefined,
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react']
        }
      }
    }
  }
});
