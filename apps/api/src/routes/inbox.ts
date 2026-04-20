import { Hono } from 'hono'
import { eq, and, desc, asc, sql, inArray } from 'drizzle-orm'
import { createDb } from '../db'
import { emails, inboxSettings } from '../db/schema'
import { deleteEmailFiles, deleteInbox } from '../lib/cleanup'
import { sha256hex, issueToken } from '../lib/crypto'
import { getSettings } from '../lib/settings'
import { authMiddleware } from './middleware'
import type { Env } from '../types'

const inbox = new Hono<{ Bindings: Env }>()

inbox.use('/:address/*', async (c, next) => {
  const path = c.req.path
  if (path.endsWith('/verify')) return next()
  return authMiddleware(c, next)
})

inbox.get('/:address', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const page = Math.max(1, parseInt(c.req.query('page') ?? '1', 10))
  const pageSize = Math.min(100, parseInt(c.req.query('pageSize') ?? '20', 10))
  const offset = (page - 1) * pageSize
  const unreadOnly = c.req.query('unread') === 'true'

  const where = unreadOnly
    ? and(eq(emails.inbox, address), eq(emails.read, false))
    : eq(emails.inbox, address)

  const [rows, countResult] = await Promise.all([
    db.select().from(emails).where(where).orderBy(desc(emails.receivedAt)).limit(pageSize).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(emails).where(where),
  ])

  return c.json({ emails: rows, total: countResult[0]?.count ?? 0, page, pageSize })
})

inbox.get('/:address/settings', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()

  const [row] = await db
    .select({
      passwordHash: inboxSettings.passwordHash,
      passwordExpiresAt: inboxSettings.passwordExpiresAt,
      inboxExpiryAt: inboxSettings.inboxExpiryAt,
    })
    .from(inboxSettings)
    .where(eq(inboxSettings.inbox, address))

  const passwordActive = !!row?.passwordHash && (!row.passwordExpiresAt || row.passwordExpiresAt > Date.now())

  return c.json({
    passwordProtected: passwordActive,
    passwordExpiresAt: passwordActive ? (row?.passwordExpiresAt ?? null) : null,
    inboxExpiryAt: row?.inboxExpiryAt ?? null,
  })
})

inbox.get('/:address/:id', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const { address, id } = c.req.param()

  const [row] = await db
    .select()
    .from(emails)
    .where(and(eq(emails.inbox, address.toLowerCase()), eq(emails.id, id)))

  if (!row) return c.json({ error: 'Not found' }, 404)

  await db.update(emails).set({ read: true }).where(eq(emails.id, id))

  return c.json({ ...row, read: true })
})

inbox.delete('/:address/:id', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const { address, id } = c.req.param()

  const [row] = await db
    .select({ r2Key: emails.r2Key })
    .from(emails)
    .where(and(eq(emails.inbox, address.toLowerCase()), eq(emails.id, id)))

  if (!row) return c.json({ error: 'Not found' }, 404)

  await deleteEmailFiles(c.env.EMAIL_BUCKET, [row])
  await db.delete(emails).where(eq(emails.id, id))

  return c.json({ success: true })
})

inbox.delete('/:address', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  await deleteInbox(db, c.env.EMAIL_BUCKET, c.req.param('address').toLowerCase())
  return c.json({ success: true })
})

inbox.post('/:address/password', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const { password } = await c.req.json<{ password: string }>()
  if (!password?.trim()) return c.json({ error: 'Password required' }, 400)

  const { passwordTtlHours } = await getSettings(db, c.env)
  const passwordHash = await sha256hex(password)
  const passwordExpiresAt = Date.now() + passwordTtlHours * 3_600_000

  await db
    .insert(inboxSettings)
    .values({ inbox: address, passwordHash, passwordExpiresAt })
    .onConflictDoUpdate({
      target: inboxSettings.inbox,
      set: { passwordHash, passwordExpiresAt },
    })

  return c.json({ success: true, expiresAt: passwordExpiresAt })
})

inbox.post('/:address/verify', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const { password } = await c.req.json<{ password: string }>()

  const [row] = await db
    .select()
    .from(inboxSettings)
    .where(eq(inboxSettings.inbox, address))

  if (!row?.passwordHash) return c.json({ verified: true })

  if (row.passwordExpiresAt && row.passwordExpiresAt < Date.now()) {
    return c.json({ error: 'Password expired' }, 401)
  }

  const { passwordTtlHours } = await getSettings(db, c.env)
  const hash = await sha256hex(password)
  if (hash !== row.passwordHash) return c.json({ error: 'Invalid password' }, 401)

  const token = issueToken(address, row.passwordHash, passwordTtlHours * 3_600_000)
  return c.json({ verified: true, token })
})

inbox.post('/:address/expiry', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const { hours } = await c.req.json<{ hours: number }>()
  if (!hours || hours <= 0) return c.json({ error: 'hours must be positive' }, 400)

  const inboxExpiryAt = Date.now() + hours * 3_600_000

  await db
    .insert(inboxSettings)
    .values({ inbox: address, inboxExpiryAt })
    .onConflictDoUpdate({
      target: inboxSettings.inbox,
      set: { inboxExpiryAt },
    })

  return c.json({ success: true, expiresAt: inboxExpiryAt })
})

inbox.delete('/:address/expiry', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()

  await db
    .update(inboxSettings)
    .set({ inboxExpiryAt: null })
    .where(eq(inboxSettings.inbox, address))

  return c.json({ success: true })
})

export { inbox }
