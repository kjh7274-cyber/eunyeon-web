import devServer from '@hono/vite-dev-server'
import adapter from '@hono/vite-dev-server/cloudflare'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    devServer({
      adapter,
      entry: 'api/index.tsx',
      export: 'app' // api/index.tsx 의 named export (default 는 Vercel 진입점)
    })
  ]
})
