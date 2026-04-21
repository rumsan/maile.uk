import { nanoid } from 'nanoid'
import { eq, asc, inArray } from 'drizzle-orm'
import { createDb } from '../db'
import { emails } from '../db/schema'
import { parseAndStore } from './email-parser'
import { deleteEmailFiles } from './cleanup'
import { fireRemoteWebhooks } from './webhooks'
import { getSettings } from './settings'
import type { Env } from '../types'

export interface IncomingEmailInput {
  from: string
  to: string
  raw: ReadableStream
  rawSize?: number
  subject?: string | null
}

export async function processIncomingEmail(env: Env, input: IncomingEmailInput) {
  const db = createDb(env.EMAIL_DB)
  const id = nanoid()
  const inboxAddress = input.to.toLowerCase()
  const subject = input.subject ?? '(no subject)'
  const now = Date.now()

  const { htmlUrl, textUrl } = await parseAndStore(
    input.raw,
    id,
    inboxAddress,
    env.EMAIL_BUCKET,
    env.R2_PUBLIC_URL,
  )

  await db.insert(emails).values({
    id,
    inbox: inboxAddress,
    fromAddress: input.from,
    toAddress: inboxAddress,
    subject,
    receivedAt: now,
    size: input.rawSize ?? 0,
    read: false,
    r2Key: `emails/${inboxAddress}/${id}`,
    htmlUrl,
    textUrl,
  })

  const { emailCountCap } = await getSettings(db, env)
  const allForInbox = await db
    .select({ id: emails.id, r2Key: emails.r2Key })
    .from(emails)
    .where(eq(emails.inbox, inboxAddress))
    .orderBy(asc(emails.receivedAt))

  if (allForInbox.length > emailCountCap) {
    const toDelete = allForInbox.slice(0, allForInbox.length - emailCountCap)
    await deleteEmailFiles(env.EMAIL_BUCKET, toDelete)
    await db.delete(emails).where(inArray(emails.id, toDelete.map((e) => e.id)))
  }

  const payload = {
    id,
    from: input.from,
    to: inboxAddress,
    subject,
    receivedAt: now,
    inbox: inboxAddress,
  }

  return { payload, email: { id, inbox: inboxAddress, subject, receivedAt: now, htmlUrl, textUrl } }
}
