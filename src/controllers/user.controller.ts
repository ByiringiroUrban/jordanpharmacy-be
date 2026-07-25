import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';

export async function getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        providerStatus: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      users.map((u: any) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role.toLowerCase(),
        providerStatus: u.providerStatus ? u.providerStatus.toLowerCase() : undefined,
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { name, role, providerStatus } = req.body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (role) updateData.role = role.toUpperCase();
    if (providerStatus) updateData.providerStatus = providerStatus.toUpperCase();

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        providerStatus: true,
      },
    });

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.toLowerCase(),
      providerStatus: user.providerStatus ? user.providerStatus.toLowerCase() : undefined,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await prisma.user.delete({ where: { id } });
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
