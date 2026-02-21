import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { messageController } from '../controllers/message.controller';

const router = Router();

router.get('/conversations', authenticate, (req, res, next) => messageController.getConversations(req, res, next));

export default router;
