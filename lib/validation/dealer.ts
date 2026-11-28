import { z } from "zod";

const blank = z.literal("").transform(() => null);
const optText = (max: number) => z.union([blank, z.string().trim().max(max)]).optional().transform((v) => v ?? null);
const phone = z.string().trim().transform((v) => v.replace(/[\s\-()]/g, "")).pipe(z.string().regex(/^\+?\d{7,15}$/, "Enter a valid phone number"));

export const dealerSchema = z.object({
  business_name: z.string().trim().min(2, "Enter the business name").max(120),
  description: optText(2000),
  trade_licence_no: z.string().trim().min(3, "Enter the trade licence number").max(60),
  trade_licence_expiry: z.union([blank, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date")]).optional().transform((v) => v ?? null),
  licence_doc_path: optText(300),
  logo_path: optText(300),
  location_id: z.coerce.number({ message: "Choose the emirate" }).int().positive("Choose the emirate"),
  address: optText(300),
  phone,
  whatsapp: z.union([blank, phone]).optional().transform((v) => v ?? null),
  email: z.union([blank, z.string().trim().email("Enter a valid email")]).optional().transform((v) => v ?? null),
  website: z.union([blank, z.string().trim().url("Enter a full link, starting with https://").max(200)]).optional().transform((v) => v ?? null),
});

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  staff_role: z.enum(["manager", "sales"]),
});
