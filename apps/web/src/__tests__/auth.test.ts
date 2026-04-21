import { describe, it, expect, beforeEach } from "vitest"
import { getToken, setToken, clearToken } from "../lib/auth"

describe("auth token cache", () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it("returns null when no token is set", () => {
    expect(getToken("test@maile.uk")).toBeNull()
  })

  it("stores and retrieves a token", () => {
    setToken("test@maile.uk", "my-token")
    expect(getToken("test@maile.uk")).toBe("my-token")
  })

  it("clears a token", () => {
    setToken("test@maile.uk", "my-token")
    clearToken("test@maile.uk")
    expect(getToken("test@maile.uk")).toBeNull()
  })

  it("isolates tokens per address", () => {
    setToken("a@maile.uk", "token-a")
    setToken("b@maile.uk", "token-b")
    expect(getToken("a@maile.uk")).toBe("token-a")
    expect(getToken("b@maile.uk")).toBe("token-b")
  })

  it("overwriting a token replaces the previous value", () => {
    setToken("test@maile.uk", "old-token")
    setToken("test@maile.uk", "new-token")
    expect(getToken("test@maile.uk")).toBe("new-token")
  })

  it("clearing a token that was never set is a no-op", () => {
    expect(() => clearToken("never-set@maile.uk")).not.toThrow()
    expect(getToken("never-set@maile.uk")).toBeNull()
  })

  it("address key is case-sensitive", () => {
    setToken("Test@maile.uk", "upper-token")
    expect(getToken("test@maile.uk")).toBeNull()
    expect(getToken("Test@maile.uk")).toBe("upper-token")
  })
})
