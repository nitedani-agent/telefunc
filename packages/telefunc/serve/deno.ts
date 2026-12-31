export { takeWebSocketsOnDeno }

import crossws from 'crossws/adapters/deno'
import { getTelefuncChannelOptions } from '../wire-protocol/channel/server/ws.js'
import { denoHooks, terminateDenoPeer } from '../workarounds/crosswsDeno.js'
import { acceptsWebSocket } from './shared.js'

/** On Deno, answers a WebSocket request that `Deno.serve()` got. Undefined on other runtimes. */
function takeWebSocketsOnDeno(): ((request: Request) => Promise<Response>) | undefined {
  if (!('Deno' in globalThis)) return undefined
  const { hooks, ...options } = getTelefuncChannelOptions({
    terminate: terminateDenoPeer,
    copiesOnSend: true,
  })
  const adapter = crossws({ ...options, hooks: denoHooks(hooks) })
  return async (request) => {
    if (!acceptsWebSocket()) return new Response(null, { status: 400 })
    return adapter.handleUpgrade(request, {})
  }
}
