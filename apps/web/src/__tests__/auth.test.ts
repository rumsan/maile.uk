import { describe, it, expect, beforeEach } from 'vitest'
import { getToken, setToken, clearToken } from '../lib/auth'

describe('auth token cache', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('returns null when no token is set', () => {
    expect(getToken('test@maile.uk')).toBeNull()
  })

  it('stores and retrieves a token', () => {
    setToken('test@maile.uk', 'my-token')
    expect(getToken('test@maile.uk')).toBe('my-token')
  })

  it('clears a token', () => {
    setToken('test@maile.uk', 'my-token')
    clearToken('test@maile.uk')
    expect(getToken('test@maile.uk')).toBeNull()
  })

  it('isolates tokens per address', () => {
    setToken('a@maile.uk', 'token-a')
    setToken('b@maile.uk', 'token-b')
    expect(getToken('a@maile.uk')).toBe('token-a')
    expect(getToken('b@maile.uk')).toBe('token-b')
  })
})
