import { z } from "zod";

// UAE mobile/landline or international number: digits, spaces, +, -, brackets.
const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ""))
  .pipe(z.string().regex(/^\+?\d{7,15}$/, "Enter a valid phone number"));

const optionalPhone = z.union([z.literal("").transform(() => undefined), phone]).optional();
const optionalEmail = z.union([z.literal("").transform(() => undefined), z.string().trim().email("Enter a valid email")]).optional();

export const enquirySchema = z
  .object({
    listingId: z.string().uuid(),
    name: z.string().trim().min(2, "Enter your name").max(80),
    phone: optionalPhone,
    email: optionalEmail,
    message: z.string().trim().max(1000).optional(),
    idempotencyKey: z.string().uuid(),
  })
  .refine((d) => d.phone || d.email, { message: "Add a phone number or an email so the seller can reply", path: ["phone"] });

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email"),
  phone: optionalPhone,
  subject: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(3000),
});

export type ActionState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string[] | undefined> } | undefined;
