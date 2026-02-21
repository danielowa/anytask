import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { paymentController } from '../controllers/payment.controller';

const router = Router();

const taskIdSchema = z.object({
  body: z.object({
    taskId: z.string().uuid(),
  }),
});

router.post('/create-intent', authenticate, validate(taskIdSchema), (req, res, next) => paymentController.createIntent(req, res, next));
router.post('/confirm', authenticate, validate(taskIdSchema), (req, res, next) => paymentController.confirm(req, res, next));
router.post('/:id/release', authenticate, (req, res, next) => paymentController.release(req, res, next));
router.get('/task/:taskId', authenticate, (req, res, next) => paymentController.getByTask(req, res, next));

export default router;
