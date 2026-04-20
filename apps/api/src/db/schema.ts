import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'

export const emails = sqliteTable(
  'emails',
  {
    id: text('id').primaryKey(),
    inbox: text('inbox').notNull(),
    fromAddress: text('from_address').notNull(),
    toAddress: text('to_address').notNull(),
    subject: text('subject').notNull().default(''),
    receivedAt: integer('received_at').notNull(),
    size: integer('size').notNull().default(0),
    read: integer('read', { mode: 'boolean' }).notNull().default(false),
    r2Key: text('r2_key').notNull(),
    htmlUrl: text('html_url'),
    textUrl: text('text_url'),
  },
  (t) => [
    index('emails_inbox_idx').on(t.inbox),
    index('emails_recv_idx').on(t.receivedAt),
  ],
)

export const inboxSettings = sqliteTable('inbox_settings', {
  inbox: text('inbox').primaryKey(),
  passwordHash: text('password_hash'),
  passwordExpiresAt: integer('password_expires_at'),
  inboxExpiryAt: integer('inbox_expiry_at'),
})

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const remoteWebhooks = sqliteTable(
  'remote_webhooks',
  {
    id: text('id').primaryKey(),
    inbox: text('inbox').notNull(),
    url: text('url').notNull(),
    label: text('label'),
    enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [index('remote_webhooks_inbox_idx').on(t.inbox)],
)
