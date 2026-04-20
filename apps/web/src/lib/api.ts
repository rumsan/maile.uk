import type { EmailDetail, InboxProtectionStatus, PaginatedEmails, RemoteWebhook } from '@maile/shared'
import { getToken } from './auth'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'

async function request<T>(path: string, address?: string, init?: RequestInit): Promise<T> {
  const token = address ? getToken(address) : null
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init?.headers as Record<string, string>) }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  if (res.status === 401) throw Object.assign(new Error('Unauthorized'), { status: 401 })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  return res.json()
}

export const api = {
  listEmails: (address: string, page = 1, pageSize = 20, unread = false) =>
    request<PaginatedEmails>(`/inbox/${address}?page=${page}&pageSize=${pageSize}&unread=${unread}`, address),

  getInboxSettings: (address: string) =>
    request<InboxProtectionStatus>(`/inbox/${address}/settings`, address),

  getEmail: (address: string, id: string) =>
    request<EmailDetail>(`/inbox/${address}/${id}`, address),

  deleteEmail: (address: string, id: string) =>
    request<{ success: boolean }>(`/inbox/${address}/${id}`, address, { method: 'DELETE' }),

  clearInbox: (address: string) =>
    request<{ success: boolean }>(`/inbox/${address}`, address, { method: 'DELETE' }),

  setPassword: (address: string, password: string) =>
    request<{ success: boolean; expiresAt: number }>(`/inbox/${address}/password`, address, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  verifyPassword: (address: string, password: string) =>
    request<{ verified: boolean; token?: string }>(`/inbox/${address}/verify`, undefined, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  setExpiry: (address: string, hours: number) =>
    request<{ success: boolean; expiresAt: number }>(`/inbox/${address}/expiry`, address, {
      method: 'POST',
      body: JSON.stringify({ hours }),
    }),

  cancelExpiry: (address: string) =>
    request<{ success: boolean }>(`/inbox/${address}/expiry`, address, { method: 'DELETE' }),

  listRemoteWebhooks: (address: string) =>
    request<RemoteWebhook[]>(`/inbox/${address}/webhooks`, address),

  addRemoteWebhook: (address: string, url: string, label?: string) =>
    request<RemoteWebhook>(`/inbox/${address}/webhooks`, address, {
      method: 'POST',
      body: JSON.stringify({ url, label }),
    }),

  toggleRemoteWebhook: (address: string, id: string, enabled: boolean) =>
    request<{ success: boolean }>(`/inbox/${address}/webhooks/${id}`, address, {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    }),

  deleteRemoteWebhook: (address: string, id: string) =>
    request<{ success: boolean }>(`/inbox/${address}/webhooks/${id}`, address, { method: 'DELETE' }),

  streamUrl: (address: string, since?: number) => {
    const token = getToken(address)
    const params = new URLSearchParams()
    if (since) params.set('since', String(since))
    if (token) params.set('token', token)
    return `${BASE}/inbox/${address}/stream?${params}`
  },
}
