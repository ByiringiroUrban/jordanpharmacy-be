import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';
import { OrderStatus } from '@prisma/client';

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, userId, placedByProviderId, items } = req.body;

    const total = items.reduce((sum: number, item: { quantity: number; unitPrice: number }) => {
      return sum + item.quantity * item.unitPrice;
    }, 0);

    const order = await prisma.order.create({
      data: {
        email,
        userId: req.user ? req.user.id : userId || null,
        placedByProviderId: placedByProviderId || null,
        total,
        status: OrderStatus.PROCESSING,
        items: {
          create: items.map((item: { productId?: string; quantity: number; unitPrice: number; productName: string }) => ({
            productId: item.productId || null,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            productName: item.productName,
          })),
        },
      },
      include: {
        items: true,
        placedByProvider: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json({
      id: order.id,
      createdAt: order.createdAt.toISOString(),
      email: order.email,
      userId: order.userId,
      total: order.total,
      status: order.status.toLowerCase(),
      placedBy: order.placedByProvider
        ? { providerId: order.placedByProvider.id, providerName: order.placedByProvider.name }
        : null,
      items: order.items.map((i: any) => ({
        productId: i.productId,
        qty: i.quantity,
        price: i.unitPrice,
        name: i.productName,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const orders = await prisma.order.findMany({
      where: {
        OR: [{ userId: req.user.id }, { email: req.user.email }],
      },
      include: {
        items: true,
        placedByProvider: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      orders.map((order: any) => ({
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        email: order.email,
        userId: order.userId,
        total: order.total,
        status: order.status.toLowerCase(),
        placedBy: order.placedByProvider
          ? { providerId: order.placedByProvider.id, providerName: order.placedByProvider.name }
          : null,
        items: order.items.map((i: any) => ({
          productId: i.productId,
          qty: i.quantity,
          price: i.unitPrice,
          name: i.productName,
        })),
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function getAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: true,
        placedByProvider: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      orders.map((order: any) => ({
        id: order.id,
        createdAt: order.createdAt.toISOString(),
        email: order.email,
        userId: order.userId,
        total: order.total,
        status: order.status.toLowerCase(),
        placedBy: order.placedByProvider
          ? { providerId: order.placedByProvider.id, providerName: order.placedByProvider.name }
          : null,
        items: order.items.map((i: any) => ({
          productId: i.productId,
          qty: i.quantity,
          price: i.unitPrice,
          name: i.productName,
        })),
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true },
    });

    res.json({
      id: order.id,
      createdAt: order.createdAt.toISOString(),
      email: order.email,
      total: order.total,
      status: order.status.toLowerCase(),
    });
  } catch (err) {
    next(err);
  }
}
