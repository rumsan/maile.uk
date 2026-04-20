---
title: Password Protection
description: Protect an inbox with a time-limited password.
---

Any inbox can be protected with a password. Once set, visitors must enter the password before reading emails.

## Setting a password

Call the API directly (UI settings panel coming soon):

```bash
curl -X POST https://api.maile.uk/inbox/hello@maile.uk/password \
  -H "Content-Type: application/json" \
  -d '{"password": "mysecret"}'
```

The password is valid for **1 hour** by default (configurable via admin settings).

## What happens when it expires

When the password TTL passes:

- The password is **removed automatically** by the cleanup cron
- Emails are **kept** — only the password requirement is lifted
- The inbox becomes publicly accessible again

## Inbox self-destruct

If you want the emails deleted when the timer runs out, use self-destruct instead:

```bash
curl -X POST https://api.maile.uk/inbox/hello@maile.uk/expiry \
  -H "Content-Type: application/json" \
  -d '{"hours": 2}'
```

After 2 hours, all emails and settings for that inbox are permanently deleted.

## Note on remote webhooks

Remote webhooks fire **regardless** of password protection — the server fires them as soon as an email arrives, before any client auth check.
