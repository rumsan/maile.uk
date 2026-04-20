import type { Context, Next } from 'hono'
import { eq } from 'drizzle-orm'
import { createDb } from '../db'
import { inboxSettings } from '../db/schema'
import { parseToken, sha256hex } from '../lib/crypto'
import type { Env } from '../types'

export async function authMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const address = c.req.param('address')?.toLowerCase()
  if (!address) return next()

  const db = createDb(c.env.EMAIL_DB)
  const [settings] = await db
    .select()
    .from(inboxSettings)
    .where(eq(inboxSettings.inbox, address))

  if (!settings?.passwordHash) return next()

  if (settings.passwordExpiresAt && settings.passwordExpiresAt < Date.now()) {
    return next()
  }

  const authHeader = c.req.header('Authorization')
  const tokenQuery = c.req.query('token')
  const rawToken = authHeader?.replace('Bearer ', '') ?? tokenQuery

  if (!rawToken) return c.json({ error: 'Unauthorized' }, 401)

  const parsed = parseToken(rawToken)
  if (
    !parsed ||
    parsed.address !== address ||
    parsed.expiresAt < Date.now() ||
    parsed.partial !== settings.passwordHash.slice(0, 16)
  ) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  return next()
}

export async function adminMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const authHeader = c.req.header('Authorization')
  const token = authHeader?.replace('Bearer ', '')
  if (!token) return c.json({ error: 'Forbidden' }, 403)

  const expected = await sha256hex(c.env.ADMIN_PASSWORD)
  const provided = await sha256hex(token)
  if (expected !== provided) return c.json({ error: 'Forbidden' }, 403)

  return next()
}
