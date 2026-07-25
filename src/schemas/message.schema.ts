import { z } from 'zod';

export const createThreadSchema = z.object({
  patientEmail: z.string().email(),
  patientName: z.string().min(2),
  providerId: z.string().optional(),
  providerName: z.string().min(2),
  subject: z.string().min(2),
  initialMessage: z.string().min(1),
});

export const sendMessageSchema = z.object({
  authorName: z.string().min(2),
  body: z.string().min(1),
});
