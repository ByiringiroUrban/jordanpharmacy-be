import { z } from 'zod';
import { ProviderStatus } from '@prisma/client';

export const applyProviderSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  license: z.string().min(2),
  specialty: z.string().min(2),
  documents: z.array(z.string()).optional().default([]),
});

export const reviewApplicationSchema = z.object({
  status: z.nativeEnum(ProviderStatus),
  notes: z.string().optional(),
});
