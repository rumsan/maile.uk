declare module 'cloudflare:test' {
  interface ProvidedEnv {
    EMAIL_DB: D1Database
    EMAIL_BUCKET: R2Bucket
    EMAIL_TTL_HOURS: string
    PASSWORD_TTL_HOURS: string
    EMAIL_COUNT_CAP: string
    CORS_ORIGIN: string
    R2_PUBLIC_URL: string
    ADMIN_PASSWORD: string
    ENABLE_DEV_ROUTES: string
  }
}
