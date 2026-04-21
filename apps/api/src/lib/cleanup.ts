import { lt, and, isNotNull, eq } from 'drizzle-orm'
import { emails, inboxSettings } from '../db/schema'
import type { DB } from '../db'
import type { ResolvedSettings } from '@maile/shared'

async function deleteEmailFiles(bucket: R2Bucket, rows: { r2Key: string }[]) {
  await Promise.all(
    rows.flatMap((r) => [
      bucket.delete(`${r.r2Key}.eml`),
      bucket.delete(`${r.r2Key}.html`),
      bucket.delete(`${r.r2Key}.txt`),
    ]),
  )
}

async function deleteInbox(db: DB, bucket: R2Bucket, inbox: string) {
  const rows = await db
    .select({ r2Key: emails.r2Key })
    .from(emails)
    .where(eq(emails.inbox, inbox))

  await deleteEmailFiles(bucket, rows)
  await db.delete(emails).where(eq(emails.inbox, inbox))
  await db.delete(inboxSettings).where(eq(inboxSettings.inbox, inbox))
}

export async function runCleanup(
  db: DB,
  bucket: R2Bucket,
  resolvedSettings: ResolvedSettings,
  unreadTtlMinutes = 10,
) {
  const now = Date.now()
  const cutoff = now - resolvedSettings.emailTtlHours * 3_600_000

  const unreadCutoff = now - unreadTtlMinutes * 60_000
  const unreadEmails = await db
    .select({ r2Key: emails.r2Key })
    .from(emails)
    .where(and(eq(emails.read, false), lt(emails.receivedAt, unreadCutoff)))

  if (unreadEmails.length > 0) {
    await deleteEmailFiles(bucket, unreadEmails)
    await db.delete(emails).where(and(eq(emails.read, false), lt(emails.receivedAt, unreadCutoff)))
  }

  const oldEmails = await db
    .select({ r2Key: emails.r2Key })
    .from(emails)
    .where(lt(emails.receivedAt, cutoff))

  if (oldEmails.length > 0) {
    await deleteEmailFiles(bucket, oldEmails)
    await db.delete(emails).where(lt(emails.receivedAt, cutoff))
  }

  await db
    .update(inboxSettings)
    .set({ passwordHash: null, passwordExpiresAt: null })
    .where(
      and(
        isNotNull(inboxSettings.passwordExpiresAt),
        lt(inboxSettings.passwordExpiresAt, now),
      ),
    )

  const expiredInboxes = await db
    .select({ inbox: inboxSettings.inbox })
    .from(inboxSettings)
    .where(
      and(
        isNotNull(inboxSettings.inboxExpiryAt),
        lt(inboxSettings.inboxExpiryAt, now),
      ),
    )

  for (const { inbox } of expiredInboxes) {
    await deleteInbox(db, bucket, inbox)
  }
}

export { deleteEmailFiles, deleteInbox }
