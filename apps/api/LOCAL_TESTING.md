# Local API Testing

## 1. Install dependencies

From the repo root:

```bash
pnpm install
```

## 2. Start the API locally

Create a local Wrangler vars file first:

```bash
cd apps/api
cp .dev.vars.example .dev.vars
```

`wrangler dev` reads `.dev.vars`, so this is how the Worker gets `ADMIN_PASSWORD` locally.

Then run the local D1 migrations and start the Worker:

```bash
pnpm db:migrate:local
pnpm dev
```

The Worker will be available at `http://127.0.0.1:8787`.

## 3. Simulate an incoming email

In another terminal:

```bash
cd apps/api
ADMIN_PASSWORD=local-admin node scripts/simulate-email.mjs
```

The `ADMIN_PASSWORD` passed to the script must match `apps/api/.dev.vars`.

Optional overrides:

```bash
DEMO_TO=alice@maile.uk \
DEMO_FROM=tester@example.com \
DEMO_SUBJECT="Inbox smoke test" \
DEMO_TEXT="Hello from local dev" \
ADMIN_PASSWORD=local-admin \
node scripts/simulate-email.mjs
```

This hits the dev-only endpoint `POST /admin/dev/simulate-email`, which is enabled only for local config and stores the message the same way as the Worker email handler.

## 4. Verify the inbox

List emails:

```bash
curl http://127.0.0.1:8787/inbox/alice@maile.uk
```

Read one email:

```bash
curl http://127.0.0.1:8787/inbox/alice@maile.uk/<email-id>
```

If the inbox has a password, first verify it:

```bash
curl -X POST http://127.0.0.1:8787/inbox/alice@maile.uk/verify \
  -H 'Content-Type: application/json' \
  -d '{"password":"your-password"}'
```

Then use the returned token as `Authorization: Bearer <token>`.

## 5. Optional webhook smoke test

Register a remote webhook:

```bash
curl -X POST http://127.0.0.1:8787/inbox/alice@maile.uk/webhooks \
  -H "Authorization: Bearer <token-if-required>" \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://webhook.site/your-id","label":"local test"}'
```

Send another simulated email and confirm the webhook receives the JSON payload.
