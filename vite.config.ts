import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { examplePath, inquiryDemoPath, inquiryEmbedPath, publishedExamples } from './src/portfolio/catalog.ts'

const serverEnvironment = [
  'GEMINI_API_KEY', 'Gemini_LLM_API_Key', 'GEMINI_MODEL', 'DEMO_ACCESS_CODE', 'SESSION_SECRET',
] as const

function localApi(): Plugin {
  return {
    name: 'inquiry-local-api',
    apply: 'serve' as const,
    config(_config, { mode }) {
      const env = loadEnv(mode, process.cwd(), '')
      for (const name of serverEnvironment) {
        if (process.env[name] === undefined && env[name] !== undefined) process.env[name] = env[name]
      }
    },
    async configureServer(server) {
      const [{ default: session }, { default: coach }] = await Promise.all([
        server.ssrLoadModule('/api/session.ts'),
        server.ssrLoadModule('/api/coach.ts'),
      ])
      server.middlewares.use((req, res, next) => {
        const path = new URL(req.url ?? '/', 'http://localhost').pathname
        const handler = path === '/api/session' ? session : path === '/api/coach' ? coach : undefined
        if (!handler) return next()
        void handler(req, res).catch(next)
      })
    },
  }
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function portfolioPages(): Plugin {
  const pages = [
    { path: '/work/', title: 'All Work · Instructional Practice', description: 'Browse examples about teaching, coaching, and professional learning.' },
    ...publishedExamples.map(example => ({
      path: examplePath(example.slug), title: `${example.name} · ${example.title}`, description: example.summary,
    })),
  ]
  const route = (pathname: string) => pages.find(page => page.path === pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/'))

  return {
    name: 'portfolio-pages',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (url.pathname === inquiryEmbedPath) req.url = `${inquiryDemoPath}index.html${url.search}`
        else if (route(url.pathname)) req.url = `/index.html${url.search}`
        next()
      })
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const shell = bundle['index.html']
        if (shell?.type !== 'asset' || typeof shell.source !== 'string') this.error('Portfolio HTML entry was not generated.')
        const workspace = bundle[`${inquiryDemoPath.slice(1)}index.html`]
        if (workspace?.type !== 'asset') this.error('Coaching workspace HTML entry was not generated.')
        this.emitFile({ type: 'asset', fileName: inquiryEmbedPath.slice(1), source: workspace.source })
        for (const page of pages) {
          const source = shell.source.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(page.title)}</title>`)
            .replace(/(<meta name="description" content=")[^"]*(")/, (_, open, close) => `${open}${escapeHtml(page.description)}${close}`)
          this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}index.html`, source })
        }
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [react(), localApi(), portfolioPages()],
  build: { rolldownOptions: { input: ['index.html', 'diagram-demo.html', 'work/inquiry/demo/index.html'] } },
})
