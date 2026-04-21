import { describe, it, expect } from "vitest"
import {
  sha256hex,
  issueToken,
  parseToken,
  hmacSign,
  hmacVerify,
} from "../lib/crypto"

describe("sha256hex", () => {
  it("produces consistent hex output", async () => {
    const h1 = await sha256hex("hello")
    const h2 = await sha256hex("hello")
    expect(h1).toBe(h2)
    expect(h1).toHaveLength(64)
  })

  it("different inputs produce different hashes", async () => {
    expect(await sha256hex("a")).not.toBe(await sha256hex("b"))
  })

  it("output is lowercase hex only", async () => {
    const h = await sha256hex("test")
    expect(h).toMatch(/^[0-9a-f]+$/)
  })

  it("empty string produces a valid 64-char hash", async () => {
    const h = await sha256hex("")
    expect(h).toHaveLength(64)
  })
})

describe("hmacSign / hmacVerify", () => {
  it("signs and verifies correctly", async () => {
    const sig = await hmacSign("secret-key", "message")
    expect(await hmacVerify("secret-key", "message", sig)).toBe(true)
  })

  it("fails verification with wrong key", async () => {
    const sig = await hmacSign("secret-key", "message")
    expect(await hmacVerify("wrong-key", "message", sig)).toBe(false)
  })

  it("fails verification with wrong data", async () => {
    const sig = await hmacSign("secret-key", "message")
    expect(await hmacVerify("secret-key", "different-message", sig)).toBe(false)
  })

  it("signature is consistent across calls", async () => {
    const sig1 = await hmacSign("key", "data")
    const sig2 = await hmacSign("key", "data")
    expect(sig1).toBe(sig2)
  })

  it("signature output is hex string", async () => {
    const sig = await hmacSign("key", "data")
    expect(sig).toMatch(/^[0-9a-f]+$/)
  })
})

describe("issueToken / parseToken", () => {
  it("round-trips correctly", () => {
    const hash = "a".repeat(64)
    const token = issueToken("test@maile.uk", hash, 3_600_000)
    const parsed = parseToken(token)
    expect(parsed?.address).toBe("test@maile.uk")
    expect(parsed?.expiresAt).toBeGreaterThan(Date.now())
    expect(parsed?.partial).toBe(hash.slice(0, 16))
  })

  it("returns null for garbage input", () => {
    expect(parseToken("not-a-token")).toBeNull()
  })

  it("expired token is detectable via expiresAt", () => {
    const hash = "b".repeat(64)
    const token = issueToken("x@maile.uk", hash, -1000)
    const parsed = parseToken(token)
    expect(parsed?.expiresAt).toBeLessThan(Date.now())
  })

  it("returns null for empty string", () => {
    expect(parseToken("")).toBeNull()
  })

  it("different addresses produce different tokens", () => {
    const hash = "c".repeat(64)
    const t1 = issueToken("a@maile.uk", hash, 3_600_000)
    const t2 = issueToken("b@maile.uk", hash, 3_600_000)
    expect(t1).not.toBe(t2)
  })

  it("parsed partial is first 16 chars of hash", () => {
    const hash = "0123456789abcdef".repeat(4)
    const token = issueToken("test@maile.uk", hash, 3_600_000)
    const parsed = parseToken(token)
    expect(parsed?.partial).toBe("0123456789abcdef")
  })
})
