// Writes how long each browser test takes: `node --import hook.mjs`, into $E2E_TIMES
import { registerHooks } from 'node:module'
if (process.env.E2E_TIMES) {
  registerHooks({
    load(url, context, next) {
      const r = next(url, context)
      if (!url.endsWith("/test-e2e/dist/runAll.js")) return r
      const source = String(r.source)
        .replace("const done = logProgress(", "const t0__ = Date.now();\n        const done = logProgress(")
        .replace('done(!!err);', "done(!!err);\n        (await import('node:fs')).appendFileSync(process.env.E2E_TIMES, JSON.stringify({ test: testDesc, at: t0__, ms: Date.now() - t0__, err: !!err }) + '\\n');")
      return { ...r, source }
    },
  })
}
