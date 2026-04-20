import { Hono } from 'hono'
import { adminMiddleware } from './middleware'
import { processIncomingEmail } from '../lib/process-email'
import { fireRemoteWebhooks } from '../lib/webhooks'
import { createDb } from '../db'
import type { Env } from '../types'

const dev = new Hono<{ Bindings: Env }>()

dev.use('*', async (c, next) => {
  if (c.env.ENABLE_DEV_ROUTES !== 'true') {
    return c.json({ error: 'Not found' }, 404)
  }
  return adminMiddleware(c, next)
})

dev.post('/simulate-email', async (c) => {
  const body = await c.req.json<{
    from?: string
    to?: string
    subject?: string
    text?: string
    html?: string
  }>()

  const to = body.to?.trim().toLowerCase()
  if (!to) return c.json({ error: '`to` is required' }, 400)

  const from = body.from?.trim() || 'sender@example.com'
  const subject = body.subject?.trim() || 'Local demo email'
  const text = body.text?.trim()
  const html = body.html?.trim()

  if (!text && !html) {
    return c.json({ error: 'Either `text` or `html` is required' }, 400)
  }

  const raw = buildRawEmail({ from, to, subject, text, html })
  const stream = new Blob([raw]).stream() as unknown as ReadableStream
  const encoded = new TextEncoder().encode(raw)
  const { payload, email } = await processIncomingEmail(c.env, {
    from,
    to,
    subject,
    raw: stream,
    rawSize: encoded.byteLength,
  })

  await fireRemoteWebhooks(createDb(c.env.EMAIL_DB), to, payload)

  return c.json({ success: true, email }, 201)
})

function buildRawEmail({
  from,
  to,
  subject,
  text,
  html,
}: {
  from: string
  to: string
  subject: string
  text?: string
  html?: string
}) {
  if (text && html) {
    const boundary = 'maile-local-boundary'
    return [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=utf-8',
      '',
      text,
      `--${boundary}`,
      'Content-Type: text/html; charset=utf-8',
      '',
      html,
      `--${boundary}--`,
      '',
    ].join('\r\n')
  }

  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    `Content-Type: ${html ? 'text/html' : 'text/plain'}; charset=utf-8`,
    '',
    html ?? text ?? '',
    '',
  ].join('\r\n')
}

export { dev }
