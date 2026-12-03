import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { getRequestListener } from '@hono/node-server'
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

// Serves /api/* from server/app.ts during `npm run dev`; on Vercel the same app runs as api/[...path].ts
const api = () => ({
  name: 'dev-api',
  configureServer(server: import('vite').ViteDevServer) {
    // Re-read on every server restart (loadEnvFile won't overwrite what an earlier run set); .env.local overrides .env
    for (const f of ['.env', '.env.local']) {
      try { Object.assign(process.env, parseEnv(readFileSync(f, 'utf8'))) } catch { /* file is optional */ }
    }
    server.middlewares.use('/api', async (req, res) => {
      req.url = req.originalUrl // connect strips the mount path, Hono's basePath wants it
      const { default: app } = await server.ssrLoadModule('/server/app.ts')
      getRequestListener(app.fetch)(req, res)
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), api()],
})
