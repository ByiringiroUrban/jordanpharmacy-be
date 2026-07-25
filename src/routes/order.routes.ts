import { Router } from 'express';
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus } from '../controllers/order.controller';
import { authenticateToken, optionalAuthenticateToken, requireRole } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createOrderSchema, updateOrderStatusSchema } from '../schemas/order.schema';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', optionalAuthenticateToken, validateBody(createOrderSchema), createOrder);
router.get('/my-orders', authenticateToken, getMyOrders);
router.get('/', authenticateToken, requireRole(Role.ADMIN, Role.PROVIDER), getAllOrders);
router.patch('/:id/status', authenticateToken, requireRole(Role.ADMIN), validateBody(updateOrderStatusSchema), updateOrderStatus);

export default router;
