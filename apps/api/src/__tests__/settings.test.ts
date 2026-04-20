import { describe, it, expect, beforeEach } from 'vitest'
import { env } from 'cloudflare:test'
import { createDb } from '../db'
import { settings } from '../db/schema'
import { getSettings } from '../lib/settings'

describe('getSettings', () => {
  let db: ReturnType<typeof createDb>

  beforeEach(async () => {
    db = createDb(env.EMAIL_DB)
    await db.delete(settings)
  })

  it('falls back to env vars when DB is empty', async () => {
    const resolved = await getSettings(db, env as any)
    expect(resolved.emailTtlHours).toBe(8)
    expect(resolved.passwordTtlHours).toBe(1)
    expect(resolved.emailCountCap).toBe(50)
  })

  it('DB value overrides env var', async () => {
    await db.insert(settings).values({ key: 'EMAIL_TTL_HOURS', value: '24', updatedAt: Date.now() })
    const resolved = await getSettings(db, env as any)
    expect(resolved.emailTtlHours).toBe(24)
    expect(resolved.emailCountCap).toBe(50)
  })
})
