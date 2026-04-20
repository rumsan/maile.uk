const baseUrl = process.env.API_BASE_URL ?? 'http://127.0.0.1:8787'
const adminPassword = process.env.ADMIN_PASSWORD ?? 'local-admin'
const to = process.env.DEMO_TO ?? 'demo@maile.uk'
const from = process.env.DEMO_FROM ?? 'sender@example.com'
const subject = process.env.DEMO_SUBJECT ?? 'Local demo email'

const payload = {
  to,
  from,
  subject,
  text: process.env.DEMO_TEXT ?? `Plain text body for ${to}`,
  html:
    process.env.DEMO_HTML ??
    `<html><body><h1>${escapeHtml(subject)}</h1><p>This was generated locally for <strong>${escapeHtml(
      to,
    )}</strong>.</p></body></html>`,
}

const res = await fetch(`${baseUrl}/admin/dev/simulate-email`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${adminPassword}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(payload),
})

const body = await res.text()
if (!res.ok) {
  console.error(body)
  process.exit(1)
}

console.log(body)

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
