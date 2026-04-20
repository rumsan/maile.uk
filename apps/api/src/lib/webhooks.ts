import { eq, and } from 'drizzle-orm'
import { remoteWebhooks } from '../db/schema'
import type { DB } from '../db'
import type { WebhookPayload } from '@maile/shared'

export async function fireRemoteWebhooks(
  db: DB,
  inbox: string,
  payload: WebhookPayload,
): Promise<void> {
  const hooks = await db
    .select()
    .from(remoteWebhooks)
    .where(and(eq(remoteWebhooks.inbox, inbox), eq(remoteWebhooks.enabled, true)))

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
