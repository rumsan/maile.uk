import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { nanoid } from 'nanoid'
import { eq, asc, inArray } from 'drizzle-orm'
import { createDb } from './db'
import { emails } from './db/schema'
import { inbox } from './routes/inbox'
import { webhooks } from './routes/webhooks'
import { stream } from './routes/stream'
import { admin } from './routes/admin'
import { parseAndStore } from './lib/email-parser'
import { deleteEmailFiles } from './lib/cleanup'
import { fireRemoteWebhooks } from './lib/webhooks'
import { getSettings } from './lib/settings'
import { runCleanup } from './lib/cleanup'
import type { Env } from './types'

const app = new Hono<{ Bindings: Env }>()

app.use('*', async (c, next) => {
  return cors({
    origin: c.env.CORS_ORIGIN,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })(c, next)
})

app.get('/health', (c) => c.json({ ok: true }))

app.route('/inbox', inbox)
app.route('/inbox', webhooks)
app.route('/inbox', stream)
app.route('/admin', admin)

export default {
  fetch: app.fetch,

  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext) {
    const db = createDb(env.EMAIL_DB)
    const id = nanoid()
    const inboxAddress = message.to.toLowerCase()
    const subject = message.headers.get('subject') ?? '(no subject)'
    const now = Date.now()

    const { htmlUrl, textUrl } = await parseAndStore(
      message.raw,
      id,
      inboxAddress,
      env.EMAIL_BUCKET,
      env.R2_PUBLIC_URL,
    )

    await db.insert(emails).values({
      id,
      inbox: inboxAddress,
      fromAddress: message.from,
      toAddress: inboxAddress,
      subject,
      receivedAt: now,
      size: message.rawSize ?? 0,
      read: false,
      r2Key: `${inboxAddress}/${id}`,
      htmlUrl,
      textUrl,
    })

    const { emailCountCap } = await getSettings(db, env)
    const allForInbox = await db
      .select({ id: emails.id, r2Key: emails.r2Key })
      .from(emails)
      .where(eq(emails.inbox, inboxAddress))
      .orderBy(asc(emails.receivedAt))

    if (allForInbox.length > emailCountCap) {
      const toDelete = allForInbox.slice(0, allForInbox.length - emailCountCap)
      await deleteEmailFiles(env.EMAIL_BUCKET, toDelete)
      await db.delete(emails).where(inArray(emails.id, toDelete.map((e) => e.id)))
    }

    ctx.waitUntil(
      fireRemoteWebhooks(db, inboxAddress, {
        id,
        from: message.from,
        to: inboxAddress,
        subject,
        receivedAt: now,
        inbox: inboxAddress,
      }),
    )
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    const db = createDb(env.EMAIL_DB)
    const resolvedSettings = await getSettings(db, env)
    ctx.waitUntil(runCleanup(db, env.EMAIL_BUCKET, resolvedSettings))
  },
}
