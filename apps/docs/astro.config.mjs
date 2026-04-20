// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

export default defineConfig({
  integrations: [
    starlight({
      title: 'maile.uk docs',
      description: 'Disposable email addresses for developers.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/rumsan/maile.uk' }],
      sidebar: [
        { label: 'Overview', slug: 'index' },
        {
          label: 'API Reference',
          items: [
            { label: 'Inbox', slug: 'api/inbox' },
            { label: 'Password Protection', slug: 'api/password' },
            { label: 'Real-time Stream (SSE)', slug: 'api/stream' },
            { label: 'Webhooks', slug: 'api/webhooks' },
            { label: 'Admin Settings', slug: 'api/admin' },
          ],
        },
        {
          label: 'UI Guide',
          items: [
            { label: 'Getting Started', slug: 'ui/getting-started' },
            { label: 'Webhooks', slug: 'ui/webhooks' },
            { label: 'Password Protection', slug: 'ui/password' },
          ],
        },
      ],
    }),
  ],
})
