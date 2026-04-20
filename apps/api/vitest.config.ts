import { defineWorkersConfig } from '@cloudflare/vitest-pool-workers/config'

export default defineWorkersConfig({
  test: {
    setupFiles: ['./src/__tests__/setup.ts'],
    poolOptions: {
      workers: {
        wrangler: { configPath: './wrangler.toml' },
        miniflare: {
          d1Databases: ['EMAIL_DB'],
          r2Buckets: ['EMAIL_BUCKET'],
          bindings: {
            EMAIL_TTL_HOURS: '8',
            PASSWORD_TTL_HOURS: '1',
            EMAIL_COUNT_CAP: '50',
            CORS_ORIGIN: 'http://localhost:3000',
            R2_PUBLIC_URL: 'http://localhost',
            ADMIN_PASSWORD: 'test-admin-password',
            ENABLE_DEV_ROUTES: 'false',
          },
        },
      },
    },
  },
})
