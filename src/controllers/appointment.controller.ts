import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';
import { AppointmentStatus } from '@prisma/client';

export async function createAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { patientName, patientEmail, providerId, date, timeSlot, reason } = req.body;

    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user ? req.user.id : null,
        providerId: providerId || null,
        patientName,
        patientEmail: patientEmail.toLowerCase(),
        date: new Date(date),
        timeSlot,
        reason,
        status: AppointmentStatus.SCHEDULED,
      },
      include: {
        provider: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
}

export async function getMyAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        OR: [
          { patientId: req.user.id },
          { patientEmail: req.user.email },
          { providerId: req.user.id },
        ],
      },
      include: {
        provider: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json(appointments);
  } catch (err) {
    next(err);
  }
}

export async function updateAppointmentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    res.json(appointment);
  } catch (err) {
    next(err);
  }
}
