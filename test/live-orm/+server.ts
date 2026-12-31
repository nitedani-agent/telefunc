import { Hono } from 'hono'
import vike from '@vikejs/hono'
import { Telefunc } from 'telefunc/node'
import { Telefunc as TelefuncBun } from 'telefunc/bun'
import { runServerAction } from './server-actions'

// `pnpm preview:bun` serves the same build through Telefunc's Bun adapter.
const tfBun = 'Bun' in globalThis ? new TelefuncBun() : undefined
const tf = tfBun ? undefined : new Telefunc()
const app = new Hono()
vike(app)

// On Bun, its adapter answered the request before it reached the app.
app.all('/_telefunc', async (c) => (tf && (await tf.serve({ request: c.req.raw }))) ?? c.text('Not found', 404))

app.post('/api/server-action', (c) => {
  const key = c.req.query('key') ?? ''
  return runServerAction(key) ? c.json({ ok: true }) : c.json({ ok: false, reason: `no action ${key}` }, 404)
})

type RuntimeRequest = Request & {
  runtime?: {
    bun?: { server: Parameters<TelefuncBun['serve']>[0]['server'] }
  }
}

async function fetch(request: RuntimeRequest): Promise<Response | undefined> {
  const { runtime } = request
  if (tfBun && runtime?.bun) {
    const response = await tfBun.serve({ request, server: runtime.bun.server })
    if (response) return response
  }
  return app.fetch(request)
}

export default {
  fetch,
  prod: {
    port: 3000,
    ...(tfBun ? { bun: { websocket: tfBun.websocket } } : {}),
  },
}
