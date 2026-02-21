import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { notificationController } from '../controllers/notification.controller';

const router = Router();

router.get('/', authenticate, (req, res, next) => notificationController.list(req, res, next));
router.patch('/read-all', authenticate, (req, res, next) => notificationController.markAllAsRead(req, res, next));
router.patch('/:id/read', authenticate, (req, res, next) => notificationController.markAsRead(req, res, next));

export default router;
