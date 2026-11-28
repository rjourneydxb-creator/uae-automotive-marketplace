import { describe, expect, it } from "vitest";
import { registerSchema, safeNextPath, updatePasswordSchema } from "@/lib/validation/auth";

describe("safeNextPath", () => {
  it("keeps same-site paths", () => expect(safeNextPath("/dashboard/listings/")).toBe("/dashboard/listings/"));
  it("rejects external and protocol-relative URLs", () => {
    expect(safeNextPath("https://evil.example")).toBe("/dashboard/");
    expect(safeNextPath("//evil.example")).toBe("/dashboard/");
    expect(safeNextPath("/\\evil.example")).toBe("/dashboard/");
  });
  it("falls back when empty", () => expect(safeNextPath(null)).toBe("/dashboard/"));
});

describe("registerSchema", () => {
  it("normalises email", () => {
    const r = registerSchema.parse({ fullName: "Sara Ali", email: " Sara@Example.COM ", password: "longenough" });
    expect(r.email).toBe("sara@example.com");
  });
  it("rejects short passwords", () => {
    expect(registerSchema.safeParse({ fullName: "Sara", email: "s@e.com", password: "short" }).success).toBe(false);
  });
});

describe("updatePasswordSchema", () => {
  it("requires matching passwords", () => {
    expect(updatePasswordSchema.safeParse({ password: "abcdefgh", confirm: "abcdefgx" }).success).toBe(false);
  });
});
