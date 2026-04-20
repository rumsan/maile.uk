import { Hono } from 'hono'
import { eq, and, gt } from 'drizzle-orm'
import { createDb } from '../db'
import { emails } from '../db/schema'
import { authMiddleware } from './middleware'
import type { Env } from '../types'

const stream = new Hono<{ Bindings: Env }>()

stream.use('/:address/stream', authMiddleware)

stream.get('/:address/stream', async (c) => {
  const db = createDb(c.env.EMAIL_DB)
  const address = c.req.param('address').toLowerCase()
  const sinceParam = c.req.query('since')
  let lastTimestamp = sinceParam ? parseInt(sinceParam, 10) : Date.now()

  const { readable, writable } = new TransformStream()
  const writer = writable.getWriter()
  const enc = new TextEncoder()

  function send(event: string, data: unknown) {
    return writer.write(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
  }

  function sleep(ms: number) {
    return new Promise<void>((resolve) => setTimeout(resolve, ms))
  }

  c.executionCtx.waitUntil(
    (async () => {
      try {
        let tick = 0
        while (true) {
          await sleep(3_000)

          const newEmails = await db
            .select()
            .from(emails)
            .where(and(eq(emails.inbox, address), gt(emails.receivedAt, lastTimestamp)))
            .orderBy(emails.receivedAt)

          for (const email of newEmails) {
            await send('new_email', { type: 'new_email', email, timestamp: Date.now() })
            lastTimestamp = Math.max(lastTimestamp, email.receivedAt)
          }

          if (++tick % 5 === 0) {
            await send('heartbeat', { type: 'heartbeat', timestamp: Date.now() })
          }
        }
      } catch {
        await writer.close().catch(() => {})
      }
    })(),
  )

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': c.env.CORS_ORIGIN,
    },
  })
})

export { stream }
