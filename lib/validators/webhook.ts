import { z } from "zod";

// Vapi webhook payload schema
export const vapiWebhookSchema = z.object({
  id: z.string(),
  assistantId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  startedAt: z.string(),
  endedAt: z.string(),
  endedReason: z.string().optional(),
  transcript: z.string(),
  // Allow any additional fields in raw payload
}).passthrough();

export type VapiWebhookPayload = z.infer<typeof vapiWebhookSchema>;

