import { describe, it, expect, beforeEach } from 'vitest'
import { env, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import worker from '../index'

describe('admin routes', () => {
  it('rejects wrong admin password with 403', async () => {
    const ctx = createExecutionContext()
    const res = await worker.fetch(
      new Request('http://localhost/admin/settings', { headers: { Authorization: 'Bearer wrong' } }),
      env as any,
      ctx,
    )
    await waitOnExecutionContext(ctx)
    expect(res.status).toBe(403)
  })

  it('returns settings with correct password', async () => {
    const ctx = createExecutionContext()
    const res = await worker.fetch(
      new Request('http://localhost/admin/settings', {
        headers: { Authorization: `Bearer ${env.ADMIN_PASSWORD}` },
      }),
      env as any,
      ctx,
    )
    await waitOnExecutionContext(ctx)
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.resolved.emailTtlHours).toBe(8)
  })

  it('PUT updates a setting', async () => {
    const ctx = createExecutionContext()
    const res = await worker.fetch(
      new Request('http://localhost/admin/settings', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${env.ADMIN_PASSWORD}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ EMAIL_COUNT_CAP: '100' }),
      }),
      env as any,
      ctx,
    )
    await waitOnExecutionContext(ctx)
    expect(res.status).toBe(200)

    const getCtx = createExecutionContext()
    const getRes = await worker.fetch(
      new Request('http://localhost/admin/settings', {
        headers: { Authorization: `Bearer ${env.ADMIN_PASSWORD}` },
      }),
      env as any,
      getCtx,
    )
    await waitOnExecutionContext(getCtx)
    const body = await getRes.json() as any
    expect(body.resolved.emailCountCap).toBe(100)
  })
})
