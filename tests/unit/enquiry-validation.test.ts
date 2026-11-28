import { describe, expect, it } from "vitest";
import { contactSchema, enquirySchema } from "@/lib/validation/enquiry";

const base = { listingId: "6f1c1f43-6d5b-4b39-9a5b-2a9e7d0b3c11", idempotencyKey: "0d7b5c1e-1f2a-4c3b-8d4e-5f6a7b8c9d0e", name: "Sara" };

describe("enquirySchema", () => {
  it("needs a phone or an email", () => {
    const r = enquirySchema.safeParse({ ...base, phone: "", email: "" });
    expect(r.success).toBe(false);
  });
  it("normalises UAE phone numbers", () => {
    const r = enquirySchema.safeParse({ ...base, phone: "+971 50-123 4567", email: "" });
    expect(r.success && r.data.phone).toBe("+971501234567");
    expect(r.success && r.data.email).toBeUndefined();
  });
  it("rejects junk phone numbers", () => {
    expect(enquirySchema.safeParse({ ...base, phone: "call me" }).success).toBe(false);
  });
  it("accepts email only", () => {
    expect(enquirySchema.safeParse({ ...base, email: "sara@example.com" }).success).toBe(true);
  });
});

describe("contactSchema", () => {
  it("requires a real message", () => {
    expect(contactSchema.safeParse({ name: "Ali", email: "ali@example.com", message: "hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ name: "Ali", email: "ali@example.com", message: "I want to list 20 cars as a dealer." }).success).toBe(true);
  });
});
