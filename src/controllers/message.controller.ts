import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';
import { MessageSender } from '@prisma/client';

export async function getThreads(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userEmail } = req.query;

    const emailToFilter = req.user ? req.user.email : userEmail ? String(userEmail) : null;

    const where: any = {};
    if (emailToFilter) {
      where.OR = [
        { patientEmail: emailToFilter.toLowerCase() },
        { provider: { email: emailToFilter.toLowerCase() } },
      ];
    }
    if (req.user && req.user.role === 'PROVIDER') {
      where.OR = [
        { providerId: req.user.id },
        { provider: { email: req.user.email } },
      ];
    }

    const threads = await prisma.thread.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    res.json(
      threads.map((t: any) => ({
        id: t.id,
        patientEmail: t.patientEmail,
        patientName: t.patientName,
        providerId: t.providerId || '',
        providerName: t.providerName,
        subject: t.subject,
        updatedAt: t.updatedAt.toISOString(),
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function createThread(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { patientEmail, patientName, providerId, providerName, subject, initialMessage } = req.body;

    const thread = await prisma.thread.create({
      data: {
        patientEmail: patientEmail.toLowerCase(),
        patientName,
        providerId: providerId || null,
        providerName,
        subject,
        messages: {
          create: {
            from: MessageSender.PATIENT,
            authorName: patientName,
            body: initialMessage,
          },
        },
      },
      include: {
        messages: true,
      },
    });

    res.status(201).json({
      threadId: thread.id,
      thread: {
        id: thread.id,
        patientEmail: thread.patientEmail,
        patientName: thread.patientName,
        providerId: thread.providerId || '',
        providerName: thread.providerName,
        subject: thread.subject,
        updatedAt: thread.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getThreadMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const threadId = req.params.threadId as string;

    const messages = await prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: 'asc' },
    });

    res.json(
      messages.map((m: any) => ({
        id: m.id,
        threadId: m.threadId,
        from: m.from.toLowerCase(),
        authorName: m.authorName,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const threadId = req.params.threadId as string;
    const { authorName, body } = req.body;

    const senderRole: MessageSender =
      req.user && req.user.role === 'PROVIDER' ? MessageSender.PROVIDER : MessageSender.PATIENT;

    const message = await prisma.message.create({
      data: {
        threadId,
        from: senderRole,
        authorName,
        body,
      },
    });

    await prisma.thread.update({
      where: { id: threadId },
      data: { updatedAt: new Date() },
    });

    res.status(201).json({
      id: message.id,
      threadId: message.threadId,
      from: message.from.toLowerCase(),
      authorName: message.authorName,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
