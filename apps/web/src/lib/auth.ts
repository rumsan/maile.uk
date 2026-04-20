const key = (address: string) => `maile_token:${address}`

export function getToken(address: string): string | null {
  try {
    return sessionStorage.getItem(key(address))
  } catch {
    return null
  }
}

export function setToken(address: string, token: string): void {
  try {
    sessionStorage.setItem(key(address), token)
  } catch {}
}

export function clearToken(address: string): void {
  try {
    sessionStorage.removeItem(key(address))
  } catch {}
}
