import { describe, it, expect } from 'vitest'
import { sha256hex, issueToken, parseToken } from '../lib/crypto'

describe('sha256hex', () => {
  it('produces consistent hex output', async () => {
    const h1 = await sha256hex('hello')
    const h2 = await sha256hex('hello')
    expect(h1).toBe(h2)
    expect(h1).toHaveLength(64)
  })

  it('different inputs produce different hashes', async () => {
    expect(await sha256hex('a')).not.toBe(await sha256hex('b'))
  })
})

describe('issueToken / parseToken', () => {
  it('round-trips correctly', () => {
    const hash = 'a'.repeat(64)
    const token = issueToken('test@maile.uk', hash, 3_600_000)
    const parsed = parseToken(token)
    expect(parsed?.address).toBe('test@maile.uk')
    expect(parsed?.expiresAt).toBeGreaterThan(Date.now())
    expect(parsed?.partial).toBe(hash.slice(0, 16))
  })

  it('returns null for garbage input', () => {
    expect(parseToken('not-a-token')).toBeNull()
  })

  it('expired token is detectable via expiresAt', () => {
    const hash = 'b'.repeat(64)
    const token = issueToken('x@maile.uk', hash, -1000)
    const parsed = parseToken(token)
    expect(parsed?.expiresAt).toBeLessThan(Date.now())
  })
})
