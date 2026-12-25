import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

// Serves catalog.html for /@creator in dev and preview. In production,
// public/.htaccess does the same. Vite's own /@vite/client, /@fs/... and
// /@react-refresh don't match this pattern.
const CREATOR_PATH = /^\/@[A-Za-z0-9._]+\/?(\?.*)?$/

const rewriteCreatorPath: Connect.NextHandleFunction = (req, _res, next) => {
  if (req.url && CREATOR_PATH.test(req.url)) req.url = '/catalog.html'
  next()
}

const creatorRoutes: Plugin = {
  name: 'creator-routes',
  configureServer: server => void server.middlewares.use(rewriteCreatorPath),
  configurePreviewServer: server => void server.middlewares.use(rewriteCreatorPath),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), creatorRoutes],
  build: {
    rolldownOptions: {
      input: { main: 'index.html', catalog: 'catalog.html' },
    },
  },
})
