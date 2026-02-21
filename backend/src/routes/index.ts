import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import taskRoutes from './task.routes';
import bidRoutes from './bid.routes';
import messageRoutes from './message.routes';
import paymentRoutes from './payment.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/tasks', taskRoutes);
router.use('/bids', bidRoutes);
router.use('/messages', messageRoutes);
router.use('/payments', paymentRoutes);
// Reviews are accessed via /api/tasks/:id/reviews (defined in task.routes.ts)
router.use('/notifications', notificationRoutes);

export default router;
