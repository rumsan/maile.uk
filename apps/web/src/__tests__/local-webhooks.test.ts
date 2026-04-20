import { describe, it, expect, beforeEach } from 'vitest'
import { getLocalWebhooks, addLocalWebhook, removeLocalWebhook } from '../lib/local-webhooks'

describe('local webhooks', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns empty array when no webhooks', () => {
    expect(getLocalWebhooks('test@maile.uk')).toEqual([])
  })

  it('adds a webhook', () => {
    const entry = addLocalWebhook('test@maile.uk', 'http://example.com/hook', 'My hook')
    const hooks = getLocalWebhooks('test@maile.uk')
    expect(hooks).toHaveLength(1)
    expect(hooks[0].url).toBe('http://example.com/hook')
    expect(hooks[0].label).toBe('My hook')
    expect(hooks[0].id).toBe(entry.id)
  })

  it('removes a webhook', () => {
    const entry = addLocalWebhook('test@maile.uk', 'http://example.com/hook')
    removeLocalWebhook('test@maile.uk', entry.id)
    expect(getLocalWebhooks('test@maile.uk')).toHaveLength(0)
  })

  it('isolates webhooks per address', () => {
    addLocalWebhook('a@maile.uk', 'http://a.com')
    addLocalWebhook('b@maile.uk', 'http://b.com')
    expect(getLocalWebhooks('a@maile.uk')).toHaveLength(1)
    expect(getLocalWebhooks('b@maile.uk')).toHaveLength(1)
    expect(getLocalWebhooks('a@maile.uk')[0].url).toBe('http://a.com')
  })
})
