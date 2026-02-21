import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { userController } from '../controllers/user.controller';

const router = Router();

const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(100).optional(),
    bio: z.string().max(1000).optional(),
    phone: z.string().max(20).optional(),
    avatarUrl: z.string().url().optional(),
  }),
});

router.get('/me', authenticate, (req, res, next) => userController.getMe(req, res, next));
router.put('/me', authenticate, validate(updateProfileSchema), (req, res, next) => userController.updateMe(req, res, next));
router.get('/:id', (req, res, next) => userController.getPublicProfile(req, res, next));
router.get('/:id/reviews', (req, res, next) => userController.getUserReviews(req, res, next));

export default router;
