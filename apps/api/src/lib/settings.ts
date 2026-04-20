import { settings } from '../db/schema'
import type { DB } from '../db'
import type { Env } from '../types'
import type { ResolvedSettings } from '@maile/shared'

export async function getSettings(db: DB, env: Env): Promise<ResolvedSettings> {
  const rows = await db.select().from(settings)
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  return {
    emailTtlHours: parseInt(map['EMAIL_TTL_HOURS'] ?? env.EMAIL_TTL_HOURS, 10),
    passwordTtlHours: parseInt(map['PASSWORD_TTL_HOURS'] ?? env.PASSWORD_TTL_HOURS, 10),
    emailCountCap: parseInt(map['EMAIL_COUNT_CAP'] ?? env.EMAIL_COUNT_CAP, 10),
  }
}
