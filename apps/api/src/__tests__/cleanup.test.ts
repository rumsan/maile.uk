import { describe, it, expect, beforeEach } from 'vitest'
import { env } from 'cloudflare:test'
import { createDb } from '../db'
import { emails, inboxSettings } from '../db/schema'
import { runCleanup } from '../lib/cleanup'
import type { ResolvedSettings } from '@maile/shared'

const SETTINGS: ResolvedSettings = { emailTtlHours: 8, passwordTtlHours: 1, emailCountCap: 50 }

function makeEmail(id: string, inbox: string, receivedAt: number) {
  return { id, inbox, fromAddress: 'a@b.com', toAddress: inbox, subject: 'Hi', receivedAt, size: 100, read: false, r2Key: `emails/${inbox}/${id}`, htmlUrl: null, textUrl: null }
}

describe('runCleanup', () => {
  let db: ReturnType<typeof createDb>

  beforeEach(async () => {
    db = createDb(env.EMAIL_DB)
    await db.delete(emails)
    await db.delete(inboxSettings)
  })

  it('deletes emails older than TTL', async () => {
    const old = Date.now() - 9 * 3_600_000
    const fresh = Date.now() - 1 * 3_600_000
    await db.insert(emails).values([makeEmail('e1', 'a@maile.uk', old), { ...makeEmail('e2', 'a@maile.uk', fresh), read: true }])

    await runCleanup(db, env.EMAIL_BUCKET as any, SETTINGS)

    const remaining = await db.select().from(emails)
    expect(remaining).toHaveLength(1)
    expect(remaining[0].id).toBe('e2')
  })

  it('clears password fields on expiry but keeps emails', async () => {
    await db.insert(emails).values([makeEmail('e3', 'b@maile.uk', Date.now())])
    await db.insert(inboxSettings).values({ inbox: 'b@maile.uk', passwordHash: 'hash', passwordExpiresAt: Date.now() - 1000 })

    await runCleanup(db, env.EMAIL_BUCKET as any, SETTINGS)

    const [s] = await db.select().from(inboxSettings)
    expect(s.passwordHash).toBeNull()
    const remaining = await db.select().from(emails)
    expect(remaining).toHaveLength(1)
  })

  it('deletes unread emails older than 10 minutes and keeps read emails', async () => {
    const unreadOld = Date.now() - 11 * 60_000
    const unreadFresh = Date.now() - 5 * 60_000
    const readOld = Date.now() - 11 * 60_000
    await db.insert(emails).values([
      makeEmail('u1', 'd@maile.uk', unreadOld),
      { ...makeEmail('u2', 'd@maile.uk', unreadFresh) },
      { ...makeEmail('u3', 'd@maile.uk', readOld), read: true },
    ])

    await runCleanup(db, env.EMAIL_BUCKET as any, SETTINGS)

    const remaining = await db.select().from(emails)
    const ids = remaining.map((r) => r.id).sort()
    expect(ids).toEqual(['u2', 'u3'])
  })

  it('deletes entire inbox on self-destruct expiry', async () => {
    await db.insert(emails).values([makeEmail('e4', 'c@maile.uk', Date.now())])
    await db.insert(inboxSettings).values({ inbox: 'c@maile.uk', inboxExpiryAt: Date.now() - 1000 })

    await runCleanup(db, env.EMAIL_BUCKET as any, SETTINGS)

    const remaining = await db.select().from(emails)
    expect(remaining).toHaveLength(0)
    const s = await db.select().from(inboxSettings)
    expect(s).toHaveLength(0)
  })
})
