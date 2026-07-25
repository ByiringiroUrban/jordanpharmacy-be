import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createProductSchema, updateProductSchema } from '../schemas/product.schema';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);
router.post('/', authenticateToken, requireRole(Role.ADMIN), validateBody(createProductSchema), createProduct);
router.put('/:id', authenticateToken, requireRole(Role.ADMIN), validateBody(updateProductSchema), updateProduct);
router.delete('/:id', authenticateToken, requireRole(Role.ADMIN), deleteProduct);

export default router;
