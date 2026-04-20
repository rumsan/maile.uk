import { Hono } from 'hono'
import { eq, and } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { createDb } from '../db'
import { remoteWebhooks } from '../db/schema'
import { authMiddleware } from './middleware'
import type { Env } from '../types'

const webhooks = new Hono<{ Bindings: Env }>()

webhooks.use('/:address/webhooks/*', authMiddleware)
webhooks.use('/:address/webhooks', authMiddleware)

webhooks.get('/:address/webhooks', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const rows = await db
    .select()
    .from(remoteWebhooks)
    .where(eq(remoteWebhooks.inbox, address))
  return c.json(rows)
})

webhooks.post('/:address/webhooks', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const { url, label } = await c.req.json<{ url: string; label?: string }>()
  if (!url) return c.json({ error: 'url required' }, 400)

  const id = nanoid()
  await db.insert(remoteWebhooks).values({
    id,
    inbox: address,
    url,
    label: label ?? null,
    enabled: true,
    createdAt: Date.now(),
  })

  return c.json({ id, inbox: address, url, label: label ?? null, enabled: true, createdAt: Date.now() }, 201)
})

webhooks.patch('/:address/webhooks/:id', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const { address, id } = c.req.param()
  const { enabled } = await c.req.json<{ enabled: boolean }>()

  const [row] = await db
    .select()
    .from(remoteWebhooks)
    .where(and(eq(remoteWebhooks.inbox, address.toLowerCase()), eq(remoteWebhooks.id, id)))

  if (!row) return c.json({ error: 'Not found' }, 404)

  await db
    .update(remoteWebhooks)
    .set({ enabled })
    .where(eq(remoteWebhooks.id, id))

  return c.json({ success: true })
})

webhooks.delete('/:address/webhooks/:id', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const { address, id } = c.req.param()

  const [row] = await db
    .select()
    .from(remoteWebhooks)
    .where(and(eq(remoteWebhooks.inbox, address.toLowerCase()), eq(remoteWebhooks.id, id)))

  if (!row) return c.json({ error: 'Not found' }, 404)

  await db.delete(remoteWebhooks).where(eq(remoteWebhooks.id, id))
  return c.json({ success: true })
})

export { webhooks }
