---
title: maile.uk
description: Disposable email addresses for developers.
---

**maile.uk** is a free, open disposable email service. Every `@maile.uk` address is instantly available — no signup required.

## Quick start

Open any inbox by visiting:

```
https://maile.uk/box/<name>
```

Or call the API directly:

```bash
curl https://api.maile.uk/inbox/hello@maile.uk
```

## Architecture

| Layer | Technology |
|-------|-----------|
| Email reception | Cloudflare Email Routing → Worker |
| Storage | Cloudflare R2 (raw + parsed files) |
| Metadata | Cloudflare D1 (SQLite) |
| API | Cloudflare Workers (Hono) |
| UI | TanStack Start + shadcn/ui |
| Real-time | Server-Sent Events (SSE) |

## Important

maile.uk is **public** — any inbox is accessible to anyone who knows the address. **Do not send secrets, passwords, or sensitive data.**

Emails are automatically deleted after **8 hours** (configurable). Each inbox holds a maximum of **50 emails** — oldest are removed first.
