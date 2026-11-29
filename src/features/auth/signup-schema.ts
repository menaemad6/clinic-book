import { z } from "zod";

const reserved = new Set([
  "www",
  "app",
  "admin",
  "api",
  "dashboard",
  "login",
  "signup",
  "mail",
  "support",
  "blog",
]);

export const slugSchema = z
  .string()
  .trim()
  .regex(
    /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/,
    "Use 3–30 lowercase letters, numbers or hyphens, with no hyphen at either end.",
  )
  .refine((slug) => !reserved.has(slug), "This subdomain is reserved.");

export const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Enter a valid email address."))
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(8)
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Use a password of at most 72 bytes.",
    ),
  type: z.enum(["doctor", "clinic"]),
  practice: z.string().trim().min(2).max(80),
  slug: slugSchema,
  terms: z.literal("on", "Accept the terms to create an account."),
});
