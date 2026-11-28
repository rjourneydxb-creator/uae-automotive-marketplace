import { describe, expect, it } from "vitest";
import { listingSchema } from "@/lib/validation/listing";
import { allowedActions } from "@/lib/listing-status";

const base = {
  make_id: "1", model_id: "2", year: "2021", condition: "used", mileage_km: "45000", price_aed: "85000",
  location_id: "3", contact_phone: "050 123 4567", features: ["4", "5"],
  trim: "", body_type: "", fuel: "petrol", transmission: "", regional_spec: "gcc", doors: "", engine_litres: "3.46", warranty: "yes", accident_free: "",
};

describe("listingSchema", () => {
  it("accepts a typical used car and normalises empty fields", () => {
    const r = listingSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.trim).toBeNull();
    expect(r.data.body_type).toBeNull();
    expect(r.data.doors).toBeNull();
    expect(r.data.engine_litres).toBe(3.5);
    expect(r.data.warranty).toBe(true);
    expect(r.data.accident_free).toBeNull();
    expect(r.data.price_negotiable).toBe(false);
    expect(r.data.contact_phone).toBe("0501234567");
    expect(r.data.features).toEqual([4, 5]);
  });
  it("needs a way to contact the seller", () => {
    expect(listingSchema.safeParse({ ...base, contact_phone: "" }).success).toBe(false);
    expect(listingSchema.safeParse({ ...base, contact_phone: "", contact_whatsapp: "+971501234567" }).success).toBe(true);
  });
  it("rejects new cars with high mileage and silly prices", () => {
    expect(listingSchema.safeParse({ ...base, condition: "new" }).success).toBe(false);
    expect(listingSchema.safeParse({ ...base, price_aed: "500" }).success).toBe(false);
    expect(listingSchema.safeParse({ ...base, year: "1900" }).success).toBe(false);
  });
});

describe("allowedActions", () => {
  it("mirrors the database's seller transitions", () => {
    expect(allowedActions("draft", false)).toContain("submit");
    expect(allowedActions("pending_review", false)).toEqual(["withdraw"]);
    expect(allowedActions("published", true)).toEqual(["pause", "sold", "archive"]);
    expect(allowedActions("paused", false)).not.toContain("resume");
    expect(allowedActions("paused", true)).toContain("resume");
    expect(allowedActions("expired", true)).toContain("renew");
  });
});
