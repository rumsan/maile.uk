export interface Email {
  id: string
  inbox: string
  fromAddress: string
  toAddress: string
  subject: string
  receivedAt: number
  size: number
  read: boolean
  r2Key: string
  htmlUrl: string | null
  textUrl: string | null
}

export interface EmailDetail extends Email {
  attachments: Attachment[]
}

export interface Attachment {
  filename: string
  mimeType: string
  size: number
}

export interface PaginatedEmails {
  emails: Email[]
  total: number
  page: number
  pageSize: number
}

export interface SSEEvent {
  type: 'new_email' | 'heartbeat'
  email?: Email
  timestamp: number
}

export interface WebhookPayload {
  id: string
  from: string
  to: string
  subject: string
  receivedAt: number
  inbox: string
}

export interface LocalWebhookEntry {
  id: string
  url: string
  label?: string
  createdAt: number
}

export interface RemoteWebhook {
  id: string
  inbox: string
  url: string
  label?: string
  enabled: boolean
  createdAt: number
}

export interface InboxSettings {
  inbox: string
  passwordHash: string | null
  passwordExpiresAt: number | null
  inboxExpiryAt: number | null
}

export interface InboxProtectionStatus {
  passwordProtected: boolean
  passwordExpiresAt: number | null
  inboxExpiryAt: number | null
}

export interface ResolvedSettings {
  emailTtlHours: number
  passwordTtlHours: number
  emailCountCap: number
}
