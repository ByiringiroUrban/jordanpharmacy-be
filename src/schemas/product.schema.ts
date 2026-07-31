import { z } from 'zod';

export const productSpecSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const createProductSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  category: z.string().optional(),
  categoryId: z.string().optional(),
  categoryLabel: z.string().optional(),
  price: z.number().nonnegative('Price must be a positive number'),
  sku: z.string().min(1),
  summary: z.string().optional().default(''),
  description: z.string().optional().default(''),
  specs: z.array(productSpecSchema).optional().default([]),
  images: z.array(z.string()).optional().default([]),
  sizes: z.array(z.string()).optional().default([]),
  colors: z.array(z.string()).optional().default([]),
  inStock: z.boolean().optional().default(true),
  imageUrl: z.string().nullable().optional(),
});

export const updateProductSchema = createProductSchema.partial();
