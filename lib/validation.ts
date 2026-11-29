import { z } from "zod";

export const experienceLevels = [
  "first-trek",
  "some-treks",
  "experienced",
  "very-experienced",
] as const;

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(120, "That looks a little long"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(6, "Please include a reachable phone or WhatsApp number")
    .max(40, "That looks a little long"),
  destination: z.string().trim().min(1, "Pick a preferred destination").max(80),
  trek: z.string().trim().max(120).optional().or(z.literal("")),
  travelDate: z.string().trim().max(60).optional().or(z.literal("")),
  travellers: z.coerce.number().int().min(1, "At least one traveller").max(50),
  experience: z.enum(experienceLevels),
  requests: z.string().trim().max(1000).optional().or(z.literal("")),
  message: z.string().trim().max(3000).optional().or(z.literal("")),
  consent: z
    .union([z.literal("on"), z.literal(true), z.literal("true")])
    .transform(() => true as const),
  // Honeypot — real users leave it empty. Non-empty = bot.
  website: z.string().max(0, "Spam detected").optional().default(""),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
