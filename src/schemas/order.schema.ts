import { z } from 'zod';
import { OrderStatus } from '@prisma/client';

export const orderItemSchema = z.object({
  productId: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  productName: z.string(),
});

export const createOrderSchema = z.object({
  email: z.string().email(),
  userId: z.string().optional(),
  placedByProviderId: z.string().optional(),
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
});

export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});
