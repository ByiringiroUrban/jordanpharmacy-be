import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';
import { ProviderStatus, Role } from '@prisma/client';

export async function submitApplication(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, license, specialty, documents } = req.body;

    const application = await prisma.providerApplication.create({
      data: {
        userId: req.user ? req.user.id : null,
        name,
        email: email.toLowerCase(),
        license,
        specialty,
        documents: documents || [],
        status: ProviderStatus.PENDING,
      },
    });

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          role: Role.PROVIDER,
          providerStatus: ProviderStatus.PENDING,
        },
      });
    }

    res.status(201).json({
      id: application.id,
      name: application.name,
      email: application.email,
      license: application.license,
      specialty: application.specialty,
      documents: application.documents,
      submittedAt: application.submittedAt.toISOString(),
      status: application.status.toLowerCase(),
    });
  } catch (err) {
    next(err);
  }
}

export async function getApplications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const applications = await prisma.providerApplication.findMany({
      orderBy: { submittedAt: 'desc' },
    });

    res.json(
      applications.map((app: any) => ({
        id: app.id,
        name: app.name,
        email: app.email,
        license: app.license,
        specialty: app.specialty,
        documents: app.documents,
        submittedAt: app.submittedAt.toISOString(),
        status: app.status.toLowerCase(),
        notes: app.notes || undefined,
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function reviewApplication(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status, notes } = req.body;

    const application = await prisma.providerApplication.update({
      where: { id },
      data: { status, notes },
    });

    await prisma.user.updateMany({
      where: { email: application.email.toLowerCase() },
      data: {
        role: Role.PROVIDER,
        providerStatus: status,
      },
    });

    res.json({
      id: application.id,
      status: application.status.toLowerCase(),
      notes: application.notes || undefined,
    });
  } catch (err) {
    next(err);
  }
}

export async function getApprovedProviders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providers = await prisma.user.findMany({
      where: {
        role: Role.PROVIDER,
        providerStatus: ProviderStatus.APPROVED,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    res.json(providers);
  } catch (err) {
    next(err);
  }
}
