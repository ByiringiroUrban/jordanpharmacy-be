import { Router } from 'express';
import {
  createAppointment,
  getMyAppointments,
  updateAppointmentStatus,
} from '../controllers/appointment.controller';
import { authenticateToken, optionalAuthenticateToken } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createAppointmentSchema, updateAppointmentStatusSchema } from '../schemas/appointment.schema';

const router = Router();

router.post('/', optionalAuthenticateToken, validateBody(createAppointmentSchema), createAppointment);
router.get('/my-appointments', authenticateToken, getMyAppointments);
router.patch('/:id/status', authenticateToken, validateBody(updateAppointmentStatusSchema), updateAppointmentStatus);

export default router;
