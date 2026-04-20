const enc = new TextEncoder()

export async function sha256hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(value))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function hmacSign(key: string, data: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(data))
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function hmacVerify(key: string, data: string, sig: string): Promise<boolean> {
  const expected = await hmacSign(key, data)
  return expected === sig
}

export function issueToken(address: string, passwordHash: string, ttlMs: number): string {
  const expiresAt = Date.now() + ttlMs
  const payload = `${address}:${expiresAt}`
  return btoa(`${payload}:${passwordHash.slice(0, 16)}`)
}

export function parseToken(token: string): { address: string; expiresAt: number; partial: string } | null {
  try {
    const decoded = atob(token)
    const lastColon = decoded.lastIndexOf(':')
    const secondLastColon = decoded.lastIndexOf(':', lastColon - 1)
    const partial = decoded.slice(lastColon + 1)
    const expiresAt = parseInt(decoded.slice(secondLastColon + 1, lastColon), 10)
    const address = decoded.slice(0, secondLastColon)
    if (!address || isNaN(expiresAt)) return null
    return { address, expiresAt, partial }
  } catch {
    return null
  }
}
