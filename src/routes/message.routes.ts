import { Router } from 'express';
import { getThreads, createThread, getThreadMessages, sendMessage } from '../controllers/message.controller';
import { optionalAuthenticateToken } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createThreadSchema, sendMessageSchema } from '../schemas/message.schema';

const router = Router();

router.get('/threads', optionalAuthenticateToken, getThreads);
router.post('/threads', optionalAuthenticateToken, validateBody(createThreadSchema), createThread);
router.get('/threads/:threadId', optionalAuthenticateToken, getThreadMessages);
router.post('/threads/:threadId/messages', optionalAuthenticateToken, validateBody(sendMessageSchema), sendMessage);

export default router;
