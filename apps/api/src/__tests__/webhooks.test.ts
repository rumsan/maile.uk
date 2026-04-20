import { describe, it, expect, beforeEach, vi } from 'vitest'
import { env } from 'cloudflare:test'
import { createDb } from '../db'
import { remoteWebhooks } from '../db/schema'
import { fireRemoteWebhooks } from '../lib/webhooks'

describe('fireRemoteWebhooks', () => {
  let db: ReturnType<typeof createDb>

  beforeEach(async () => {
    db = createDb(env.EMAIL_DB)
    await db.delete(remoteWebhooks)
  })

  it('does not fire disabled webhooks', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'))
    await db.insert(remoteWebhooks).values({ id: 'w1', inbox: 'test@maile.uk', url: 'http://example.com', enabled: false, createdAt: Date.now() })

    await fireRemoteWebhooks(db, 'test@maile.uk', { id: 'e1', from: 'a@b.com', to: 'test@maile.uk', subject: 'Hi', receivedAt: Date.now(), inbox: 'test@maile.uk' })
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('fires enabled webhooks with correct payload shape', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'))
    await db.insert(remoteWebhooks).values({ id: 'w2', inbox: 'test@maile.uk', url: 'http://example.com/hook', enabled: true, createdAt: Date.now() })

    const payload = { id: 'e2', from: 'sender@b.com', to: 'test@maile.uk', subject: 'Hello', receivedAt: 1234567890, inbox: 'test@maile.uk' }
    await fireRemoteWebhooks(db, 'test@maile.uk', payload)

    expect(fetchSpy).toHaveBeenCalledWith('http://example.com/hook', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify(payload),
    }))
    fetchSpy.mockRestore()
  })
})
