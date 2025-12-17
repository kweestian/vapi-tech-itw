import { z } from "zod";

// Vapi webhook payload schema with timestamp normalization
export const vapiWebhookSchema = z
  .object({
    id: z.string(),
    assistantId: z.string().optional(),
    createdAt: z.string().transform((str) => new Date(str)),
    updatedAt: z.string().transform((str) => new Date(str)),
    startedAt: z.string().transform((str) => new Date(str)),
    endedAt: z.string().transform((str) => new Date(str)),
    endedReason: z.string().optional(),
    transcript: z.string(),
    // Allow any additional fields in raw payload
  })
  .passthrough();

export type VapiWebhookPayload = z.infer<typeof vapiWebhookSchema>;
