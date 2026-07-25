import { z } from 'zod';

export const productSpecSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const createProductSchema = z.object({
  slug: z.string().min(2),
  name: z.string().min(2),
  categoryId: z.string().uuid('Invalid Category ID'),
  categoryLabel: z.string().min(2),
  price: z.number().positive('Price must be greater than zero'),
  sku: z.string().min(2),
  summary: z.string(),
  description: z.string(),
  specs: z.array(productSpecSchema).optional().default([]),
  inStock: z.boolean().optional().default(true),
  imageUrl: z.string().optional(),
});

export const updateProductSchema = createProductSchema.partial();
