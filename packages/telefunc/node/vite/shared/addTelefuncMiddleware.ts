export { addTelefuncMiddleware }

import { serveNode } from '../../server/telefunc.js'
import { REQUEST_KIND_HEADER } from '../../../wire-protocol/wire/requestKind.js'
import type { PreviewServer, ViteDevServer } from 'vite'

function addTelefuncMiddleware({ middlewares, httpServer }: ViteDevServer | PreviewServer) {
  middlewares.use(async (req, res, next) => {
    // Only for a call that gets here: Vite's proxy and Cloudflare's plugin take theirs before, and its WebSocket too.
    if (httpServer && REQUEST_KIND_HEADER in req.headers) {
      const { Telefunc } = await import('../../../serve/node.js')
      new Telefunc().installWebSocket(httpServer)
    }
    if (!(await serveNode(req, res))) next()
  })
}
