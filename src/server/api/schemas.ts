import { z } from "zod";

export const uuid = z.string().uuid();
export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");
export const isoDateTime = z.string().datetime();

export const availabilityQuerySchema = z.object({
  doctorId: uuid,
  date: isoDate,
});

export const patientSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  age: z.coerce.number().int().min(0).max(120),
  email: z.email().max(254).transform((value) => value.toLowerCase()).optional(),
});

export const bookingBodySchema = z.object({
  doctorId: uuid,
  serviceId: uuid,
  locationId: uuid,
  startAt: isoDateTime,
  patient: patientSchema,
});

export const rescheduleBodySchema = z.object({
  startAt: isoDateTime,
});

export const aiChatMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(2000),
  })
  .refine((message) => message.role !== "user" || message.content.length <= 1000, {
    message: "Question must be 1000 characters or fewer.",
    path: ["content"],
  });

export const aiChatBodySchema = z.object({
  tenantId: uuid,
  messages: z
    .array(aiChatMessageSchema)
    .min(1)
    .max(10)
    .refine((messages) => messages.some((message) => message.role === "user"), {
      message: "Ask a question to get started.",
      path: ["messages"],
    }),
});

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;
export type BookingBody = z.infer<typeof bookingBodySchema>;
export type RescheduleBody = z.infer<typeof rescheduleBodySchema>;
export type AiChatBody = z.infer<typeof aiChatBodySchema>;
