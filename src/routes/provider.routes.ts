import { Router } from 'express';
import {
  submitApplication,
  getApplications,
  reviewApplication,
  getApprovedProviders,
} from '../controllers/provider.controller';
import { authenticateToken, optionalAuthenticateToken, requireRole } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { applyProviderSchema, reviewApplicationSchema } from '../schemas/provider.schema';
import { Role } from '@prisma/client';

const router = Router();

router.post('/apply', optionalAuthenticateToken, validateBody(applyProviderSchema), submitApplication);
router.get('/applications', authenticateToken, requireRole(Role.ADMIN), getApplications);
router.patch('/applications/:id/review', authenticateToken, requireRole(Role.ADMIN), validateBody(reviewApplicationSchema), reviewApplication);
router.get('/', getApprovedProviders);

export default router;
