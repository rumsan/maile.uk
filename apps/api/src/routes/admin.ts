import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { createDb } from '../db'
import { settings } from '../db/schema'
import { getSettings } from '../lib/settings'
import { adminMiddleware } from './middleware'
import type { Env } from '../types'

const ALLOWED_KEYS = ['EMAIL_TTL_HOURS', 'PASSWORD_TTL_HOURS', 'EMAIL_COUNT_CAP'] as const
type SettingKey = (typeof ALLOWED_KEYS)[number]

const admin = new Hono<{ Bindings: Env }>()

admin.use('*', adminMiddleware)

admin.get('/settings', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const resolved = await getSettings(db, c.env)

  const rows = await db.select().from(settings)
  const dbValues = Object.fromEntries(rows.map((r) => [r.key, r.value]))

  return c.json({
    resolved,
    overrides: dbValues,
    defaults: {
      EMAIL_TTL_HOURS: c.env.EMAIL_TTL_HOURS,
      PASSWORD_TTL_HOURS: c.env.PASSWORD_TTL_HOURS,
      EMAIL_COUNT_CAP: c.env.EMAIL_COUNT_CAP,
    },
  })
})

admin.put('/settings', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const body = await c.req.json<Partial<Record<SettingKey, string>>>()
  const now = Date.now()

  for (const key of ALLOWED_KEYS) {
    if (body[key] !== undefined) {
      if (isNaN(parseInt(body[key]!, 10))) {
        return c.json({ error: `${key} must be numeric` }, 400)
      }
      await db
        .insert(settings)
        .values({ key, value: body[key]!, updatedAt: now })
        .onConflictDoUpdate({ target: settings.key, set: { value: body[key]!, updatedAt: now } })
    }
  }

  return c.json({ success: true })
})

admin.delete('/settings/:key', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const key = c.req.param('key')

  if (!ALLOWED_KEYS.includes(key as SettingKey)) {
    return c.json({ error: 'Unknown setting key' }, 400)
  }

  await db.delete(settings).where(eq(settings.key, key))
  return c.json({ success: true })
})

export { admin }
