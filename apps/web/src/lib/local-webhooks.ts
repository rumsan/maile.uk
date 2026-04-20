import { nanoid } from 'nanoid'
import type { LocalWebhookEntry, WebhookPayload } from '@maile/shared'

const key = (address: string) => `maile_local_webhooks:${address}`

export function getLocalWebhooks(address: string): LocalWebhookEntry[] {
  try {
    return JSON.parse(localStorage.getItem(key(address)) ?? '[]')
  } catch {
    return []
  }
}

export function addLocalWebhook(address: string, url: string, label?: string): LocalWebhookEntry {
  const entry: LocalWebhookEntry = { id: nanoid(), url, label, createdAt: Date.now() }
  const existing = getLocalWebhooks(address)
  localStorage.setItem(key(address), JSON.stringify([...existing, entry]))
  return entry
}

export function removeLocalWebhook(address: string, id: string): void {
  const filtered = getLocalWebhooks(address).filter((w) => w.id !== id)
  localStorage.setItem(key(address), JSON.stringify(filtered))
}

export async function fireLocalWebhooks(address: string, payload: WebhookPayload): Promise<void> {
  const hooks = getLocalWebhooks(address)
  await Promise.allSettled(
    hooks.map((hook) =>
      fetch(hook.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    ),
  )
}

export async function testLocalWebhook(url: string, address: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'test-id',
        from: 'test@example.com',
        to: address,
        subject: 'Test webhook from maile.uk',
        receivedAt: Date.now(),
        inbox: address,
      } satisfies WebhookPayload),
    })
    return res.ok
  } catch {
    return false
  }
}
