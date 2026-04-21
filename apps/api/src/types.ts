export type Env = {
  EMAIL_DB: D1Database
  EMAIL_BUCKET: R2Bucket
  EMAIL_TTL_HOURS: string
  UNREAD_TTL_MINUTES: string
  PASSWORD_TTL_HOURS: string
  EMAIL_COUNT_CAP: string
  R2_PUBLIC_URL: string
  CORS_ORIGIN: string
  ADMIN_PASSWORD: string
  ENABLE_DEV_ROUTES: string
}
