import { describe, it, expect, beforeEach, vi, afterEach } from "vitest"
import {
  getLocalWebhooks,
  addLocalWebhook,
  removeLocalWebhook,
  fireLocalWebhooks,
  testLocalWebhook,
} from "../lib/local-webhooks"

describe("local webhooks — storage", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("returns empty array when no webhooks", () => {
    expect(getLocalWebhooks("test@maile.uk")).toEqual([])
  })

  it("adds a webhook", () => {
    const entry = addLocalWebhook(
      "test@maile.uk",
      "http://example.com/hook",
      "My hook"
    )
    const hooks = getLocalWebhooks("test@maile.uk")
    expect(hooks).toHaveLength(1)
    expect(hooks[0].url).toBe("http://example.com/hook")
    expect(hooks[0].label).toBe("My hook")
    expect(hooks[0].id).toBe(entry.id)
  })

  it("removes a webhook", () => {
    const entry = addLocalWebhook("test@maile.uk", "http://example.com/hook")
    removeLocalWebhook("test@maile.uk", entry.id)
    expect(getLocalWebhooks("test@maile.uk")).toHaveLength(0)
  })

  it("isolates webhooks per address", () => {
    addLocalWebhook("a@maile.uk", "http://a.com")
    addLocalWebhook("b@maile.uk", "http://b.com")
    expect(getLocalWebhooks("a@maile.uk")).toHaveLength(1)
    expect(getLocalWebhooks("b@maile.uk")).toHaveLength(1)
    expect(getLocalWebhooks("a@maile.uk")[0].url).toBe("http://a.com")
  })

  it("addLocalWebhook sets a numeric createdAt timestamp", () => {
    const before = Date.now()
    const entry = addLocalWebhook("test@maile.uk", "http://example.com")
    const after = Date.now()
    expect(entry.createdAt).toBeGreaterThanOrEqual(before)
    expect(entry.createdAt).toBeLessThanOrEqual(after)
  })

  it("adding multiple webhooks accumulates them", () => {
    addLocalWebhook("test@maile.uk", "http://first.com", "First")
    addLocalWebhook("test@maile.uk", "http://second.com", "Second")
    const hooks = getLocalWebhooks("test@maile.uk")
    expect(hooks).toHaveLength(2)
    expect(hooks.map((h) => h.url)).toContain("http://first.com")
    expect(hooks.map((h) => h.url)).toContain("http://second.com")
  })

  it("removing a non-existent id is a no-op", () => {
    addLocalWebhook("test@maile.uk", "http://example.com")
    removeLocalWebhook("test@maile.uk", "does-not-exist")
    expect(getLocalWebhooks("test@maile.uk")).toHaveLength(1)
  })
})

describe("fireLocalWebhooks", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("fires POST requests for each enabled webhook", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("ok"))
    addLocalWebhook("test@maile.uk", "http://hook1.com")
    addLocalWebhook("test@maile.uk", "http://hook2.com")

    const payload = {
      id: "e1",
      from: "a@b.com",
      to: "test@maile.uk",
      subject: "Hi",
      receivedAt: 1234567890,
      inbox: "test@maile.uk",
    }
    await fireLocalWebhooks("test@maile.uk", payload)

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://hook1.com",
      expect.objectContaining({ method: "POST", body: JSON.stringify(payload) })
    )
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://hook2.com",
      expect.objectContaining({ method: "POST", body: JSON.stringify(payload) })
    )
  })

  it("does nothing when there are no webhooks", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("ok"))
    await fireLocalWebhooks("empty@maile.uk", {
      id: "e1",
      from: "a@b.com",
      to: "empty@maile.uk",
      subject: "Hi",
      receivedAt: 1234567890,
      inbox: "empty@maile.uk",
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("sends Content-Type: application/json header", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("ok"))
    addLocalWebhook("test@maile.uk", "http://hook.com")
    await fireLocalWebhooks("test@maile.uk", {
      id: "e1",
      from: "a@b.com",
      to: "test@maile.uk",
      subject: "Hi",
      receivedAt: 0,
      inbox: "test@maile.uk",
    })
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://hook.com",
      expect.objectContaining({
        headers: { "Content-Type": "application/json" },
      })
    )
  })

  it("does not throw when a hook request fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network error"))
    addLocalWebhook("test@maile.uk", "http://failing-hook.com")
    await expect(
      fireLocalWebhooks("test@maile.uk", {
        id: "e1",
        from: "a@b.com",
        to: "test@maile.uk",
        subject: "Hi",
        receivedAt: 0,
        inbox: "test@maile.uk",
      })
    ).resolves.toBeUndefined()
  })
})

describe("testLocalWebhook", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("returns true when endpoint responds with 2xx", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("ok", { status: 200 })
    )
    const result = await testLocalWebhook(
      "http://example.com/hook",
      "test@maile.uk"
    )
    expect(result).toBe(true)
  })

  it("returns false when endpoint responds with non-2xx", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("error", { status: 500 })
    )
    const result = await testLocalWebhook(
      "http://example.com/hook",
      "test@maile.uk"
    )
    expect(result).toBe(false)
  })

  it("returns false when fetch throws", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network error"))
    const result = await testLocalWebhook(
      "http://example.com/hook",
      "test@maile.uk"
    )
    expect(result).toBe(false)
  })

  it("sends a well-shaped test payload", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("ok"))
    await testLocalWebhook("http://example.com/hook", "test@maile.uk")
    const [, init] = fetchSpy.mock.calls[0]
    const body = JSON.parse((init as RequestInit).body as string)
    expect(body).toMatchObject({
      id: expect.any(String),
      from: expect.any(String),
      to: "test@maile.uk",
      subject: expect.any(String),
      receivedAt: expect.any(Number),
      inbox: "test@maile.uk",
    })
  })
})
