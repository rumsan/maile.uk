---
title: Webhooks
description: Local and remote webhook configuration.
---

Go to **Webhooks** in the sidebar of any inbox to manage webhooks.

## Local webhooks

Local webhooks are stored in your **browser's localStorage** and fired client-side via `fetch` when a new email arrives through the SSE connection.

Use local webhooks when:
- You want to trigger actions in your browser
- You're testing locally with a tool like [ngrok](https://ngrok.com) or [localhost.run](https://localhost.run)
- You don't need server-side delivery guarantees

**Note:** Local webhooks only fire when the browser tab is open.

## Remote webhooks

Remote webhooks are stored in the database and fired **server-side** by the Worker as soon as an email is received — before any browser is involved.

Use remote webhooks when:
- You want delivery even when the browser is closed
- You're integrating with a CI/CD pipeline or Slack

Remote webhooks can be **enabled or disabled** individually without deleting them — useful for temporarily pausing a hook.

## Webhook payload

Both webhook types send the same payload:

```json
{
  "id": "V1StGXR8_Z5jdHi6B-myT",
  "from": "sender@example.com",
  "to": "hello@maile.uk",
  "subject": "Your OTP: 123456",
  "receivedAt": 1713600000000,
  "inbox": "hello@maile.uk"
}
```

Use the **Test** button to send a sample payload to any local webhook.
