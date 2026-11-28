import { z } from "zod";
import { BODY_TYPES, FUEL_TYPES, REGIONAL_SPECS, TRANSMISSIONS } from "@/lib/search/filters";

const keys = <T extends Record<string, string>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];
const blank = z.literal("").transform(() => null);
const optText = (max: number) => z.union([blank, z.string().trim().max(max)]).optional().transform((v) => v ?? null);
const optInt = (min: number, max: number, msg: string) =>
  z.union([blank, z.coerce.number({ message: msg }).int(msg).min(min, msg).max(max, msg)]).optional().transform((v) => v ?? null);
const optEnum = <T extends [string, ...string[]]>(values: T) => z.union([blank, z.enum(values)]).optional().transform((v) => v ?? null);
const triState = z.enum(["", "yes", "no"]).optional().transform((v) => (v === "yes" ? true : v === "no" ? false : null));
const phone = z
  .union([blank, z.string().trim().transform((v) => v.replace(/[\s\-()]/g, "")).pipe(z.string().regex(/^\+?\d{7,15}$/, "Enter a valid phone number"))])
  .optional()
  .transform((v) => v ?? null);

export const CURRENT_YEAR = 2026;

export const listingSchema = z.object({
  make_id: z.coerce.number({ message: "Choose a make" }).int().positive("Choose a make"),
  model_id: z.coerce.number({ message: "Choose a model" }).int().positive("Choose a model"),
  trim: optText(60),
  year: z.coerce.number({ message: "Enter the year" }).int().min(1950, "Enter a year from 1950").max(CURRENT_YEAR + 1, `Enter a year up to ${CURRENT_YEAR + 1}`),
  condition: z.enum(["used", "new"]),
  mileage_km: z.coerce.number({ message: "Enter the mileage" }).int().min(0, "Mileage can't be negative").max(2_000_000, "Mileage looks too high"),
  body_type: optEnum(keys(BODY_TYPES)),
  fuel: optEnum(keys(FUEL_TYPES)),
  transmission: optEnum(keys(TRANSMISSIONS)),
  regional_spec: optEnum(keys(REGIONAL_SPECS)),
  exterior_colour: optText(40),
  interior_colour: optText(40),
  doors: optInt(1, 8, "Doors must be 1 to 8"),
  seats: optInt(1, 60, "Seats must be 1 to 60"),
  cylinders: optInt(0, 16, "Cylinders must be 0 to 16"),
  engine_litres: z.union([blank, z.coerce.number({ message: "Enter litres, e.g. 3.5" }).min(0.5, "Enter litres, e.g. 3.5").max(10, "Enter litres, e.g. 3.5")]).optional().transform((v) => (v == null ? null : Math.round(v * 10) / 10)),
  horsepower: optInt(30, 2000, "Horsepower must be 30 to 2000"),
  warranty: triState,
  service_history: triState,
  accident_free: triState,
  price_aed: z.coerce.number({ message: "Enter the price" }).int("Enter a whole number").min(1000, "Price must be at least AED 1,000").max(99_999_999, "Price looks too high"),
  price_negotiable: z.enum(["on"]).optional().transform((v) => v === "on"),
  description: optText(4000),
  location_id: z.coerce.number({ message: "Choose a location" }).int().positive("Choose a location"),
  contact_name: optText(80),
  contact_phone: phone,
  contact_whatsapp: phone,
  features: z.array(z.coerce.number().int().positive()).max(80).default([]),
}).refine((d) => d.condition === "used" || d.mileage_km <= 500, { message: "New cars should have under 500 km", path: ["mileage_km"] })
  .refine((d) => d.contact_phone || d.contact_whatsapp, { message: "Add a phone or WhatsApp number buyers can reach", path: ["contact_phone"] });

export type ListingInput = z.infer<typeof listingSchema>;

/** FormData -> plain object, keeping the multi-value features field as an array. */
export function listingFormToObject(fd: FormData) {
  const obj: Record<string, unknown> = Object.fromEntries(fd);
  obj.features = fd.getAll("features");
  return obj;
}

export const rejectSchema = z.object({
  listingId: z.string().uuid(),
  reason: z.string().trim().min(5, "Give the seller a reason (at least 5 characters)").max(500),
});

export const reportSchema = z.object({
  listingId: z.string().uuid(),
  reason: z.enum(["scam", "wrong_info", "sold", "duplicate", "offensive", "other"]),
  details: z.string().trim().max(1000).optional(),
});

export const REPORT_REASONS = {
  scam: "Looks like a scam",
  wrong_info: "Wrong price or details",
  sold: "Car is already sold",
  duplicate: "Duplicate listing",
  offensive: "Offensive content",
  other: "Something else",
} as const;

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phone,
  whatsapp: phone,
});
