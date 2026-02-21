import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { bidController } from '../controllers/bid.controller';

const router = Router();

const updateBidSchema = z.object({
  body: z.object({
    status: z.enum(['accepted', 'rejected', 'withdrawn']),
  }),
});

router.patch('/:id', authenticate, validate(updateBidSchema), (req, res, next) => bidController.updateStatus(req, res, next));

export default router;
