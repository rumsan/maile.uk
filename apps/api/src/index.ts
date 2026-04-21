import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createDb } from './db'
import { inbox } from './routes/inbox'
import { webhooks } from './routes/webhooks'
import { admin } from './routes/admin'
import { dev } from './routes/dev'
import { fireRemoteWebhooks } from './lib/webhooks'
import { processIncomingEmail } from './lib/process-email'
import { runCleanup } from './lib/cleanup'
import { getSettings } from './lib/settings'
import type { Env } from './types'

const app = new Hono<{ Bindings: Env }>()

app.use('*', async (c, next) => {
  return cors({
    origin: c.env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })(c, next)
})

app.get('/health', (c) => c.json({ ok: true }))

app.get('/__r2/:bucket/:key{.+}', async (c) => {
  if (c.env.ENABLE_DEV_ROUTES !== 'true') return c.notFound()
  const object = await c.env.EMAIL_BUCKET.get(c.req.param('key'))
  if (!object) return c.notFound()
  const headers = new Headers()
  object.writeHttpMetadata(headers)
  return new Response(object.body, { headers })
})

app.route('/inbox', inbox)
app.route('/inbox', webhooks)
app.route('/admin', admin)
app.route('/admin/dev', dev)

export default {
  fetch: app.fetch,

  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext) {
    const { payload } = await processIncomingEmail(env, {
      from: message.from,
      to: message.to,
      subject: message.headers.get('subject'),
      raw: message.raw,
      rawSize: message.rawSize ?? 0,
    })

    ctx.waitUntil(
      fireRemoteWebhooks(createDb(env.EMAIL_DB), message.to.toLowerCase(), payload),
    )
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    const db = createDb(env.EMAIL_DB)
    const resolvedSettings = await getSettings(db, env)
    const unreadTtlMinutes = env.UNREAD_TTL_MINUTES ? parseInt(env.UNREAD_TTL_MINUTES, 10) : 10
    ctx.waitUntil(runCleanup(db, env.EMAIL_BUCKET, resolvedSettings, unreadTtlMinutes))
  },
}
