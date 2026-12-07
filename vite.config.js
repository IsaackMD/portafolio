import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function prerenderPortfolio() {
  let resolvedConfig

  return {
    name: 'prerender-portfolio',
    apply: 'build',
    configResolved(config) {
      resolvedConfig = config
    },
    async closeBundle() {
      if (resolvedConfig.build.ssr) return

      const { createServer } = await import('vite')
      const ssrServer = await createServer({
        root: resolvedConfig.root,
        base: resolvedConfig.base,
        server: { middlewareMode: true },
        appType: 'custom',
        logLevel: 'error',
      })

      try {
        const { render } = await ssrServer.ssrLoadModule('/src/entry-server.jsx')
        const buildIsoDate = new Date().toISOString()
        const appHtml = render(buildIsoDate)

        const outDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir)
        const htmlPath = path.join(outDir, 'index.html')
        const template = await readFile(htmlPath, 'utf-8')
        const buildDateScript = `<script>window.__PORTFOLIO_BUILD_DATE__=${JSON.stringify(buildIsoDate)};</script>`
        const html = template
          .replace('</head>', `    ${buildDateScript}\n  </head>`)
          .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

        await writeFile(htmlPath, html, 'utf-8')
        console.log('✓ Pre-rendered static HTML into dist/index.html')
      } finally {
        await ssrServer.close()
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderPortfolio()],
})
