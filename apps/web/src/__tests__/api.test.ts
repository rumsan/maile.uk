import { describe, it, expect, vi, afterEach } from "vitest"

// We test the api module's request logic by mocking fetch at the global level.
// The BASE URL falls back to http://localhost:8787 in test (no VITE_API_URL).

afterEach(() => {
  vi.restoreAllMocks()
  sessionStorage.clear()
})

function mockFetch(body: unknown, status = 200) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  )
}

describe("api.listEmails", () => {
  it("calls the correct URL with default pagination", async () => {
    const spy = mockFetch({ emails: [], total: 0, page: 1, pageSize: 20 })
    const { api } = await import("../lib/api")
    await api.listEmails("hello@maile.uk")
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining(
        "/inbox/hello@maile.uk?page=1&pageSize=20&unread=false"
      ),
      expect.any(Object)
    )
  })

  it("throws with status 401 on unauthorized", async () => {
    mockFetch({ error: "Unauthorized" }, 401)
    const { api } = await import("../lib/api")
    await expect(api.listEmails("locked@maile.uk")).rejects.toMatchObject({
      status: 401,
    })
  })

  it("passes unread=true when requested", async () => {
    const spy = mockFetch({ emails: [], total: 0, page: 1, pageSize: 20 })
    const { api } = await import("../lib/api")
    await api.listEmails("hello@maile.uk", 1, 20, true)
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("unread=true"),
      expect.any(Object)
    )
  })
})

describe("api.deleteEmail", () => {
  it("sends DELETE request to correct URL", async () => {
    const spy = mockFetch({ success: true })
    const { api } = await import("../lib/api")
    await api.deleteEmail("hello@maile.uk", "email-id-1")
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("/inbox/hello@maile.uk/email-id-1"),
      expect.objectContaining({ method: "DELETE" })
    )
  })
})

describe("api.clearInbox", () => {
  it("sends DELETE request to inbox root", async () => {
    const spy = mockFetch({ success: true })
    const { api } = await import("../lib/api")
    await api.clearInbox("hello@maile.uk")
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("/inbox/hello@maile.uk"),
      expect.objectContaining({ method: "DELETE" })
    )
  })
})

describe("api.verifyPassword", () => {
  it("sends POST with password in body", async () => {
    const spy = mockFetch({ verified: true, token: "tok123" })
    const { api } = await import("../lib/api")
    const result = await api.verifyPassword("hello@maile.uk", "mypassword")
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("/inbox/hello@maile.uk/verify"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ password: "mypassword" }),
      })
    )
    expect(result).toMatchObject({ verified: true, token: "tok123" })
  })
})

describe("api.addRemoteWebhook", () => {
  it("sends POST with url and label", async () => {
    const spy = mockFetch({
      id: "wh1",
      inbox: "hello@maile.uk",
      url: "http://hook.com",
      label: "My hook",
      enabled: true,
      createdAt: 0,
    })
    const { api } = await import("../lib/api")
    await api.addRemoteWebhook("hello@maile.uk", "http://hook.com", "My hook")
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("/inbox/hello@maile.uk/webhooks"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ url: "http://hook.com", label: "My hook" }),
      })
    )
  })
})

describe("api.streamUrl", () => {
  it("returns URL with address in path", async () => {
    const { api } = await import("../lib/api")
    const url = api.streamUrl("hello@maile.uk")
    expect(url).toContain("/inbox/hello@maile.uk/stream")
  })

  it("appends since param when provided", async () => {
    const { api } = await import("../lib/api")
    const url = api.streamUrl("hello@maile.uk", 1234567890)
    expect(url).toContain("since=1234567890")
  })
})
