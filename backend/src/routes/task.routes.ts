import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { z } from 'zod';
import { taskController } from '../controllers/task.controller';
import { bidController } from '../controllers/bid.controller';
import { messageController } from '../controllers/message.controller';
import { reviewController } from '../controllers/review.controller';

const router = Router();

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    description: z.string().min(10),
    category: z.enum(['coding', 'design', 'writing', 'delivery', 'cleaning', 'moving', 'errands', 'tutoring', 'repair', 'other']),
    type: z.enum(['online', 'in_person']).default('online'),
    budgetMin: z.number().positive(),
    budgetMax: z.number().positive(),
    locationLat: z.number().optional(),
    locationLng: z.number().optional(),
    locationAddress: z.string().max(500).optional(),
    deadline: z.string().datetime().optional(),
  }).refine((data) => data.budgetMax >= data.budgetMin, {
    message: 'Maximum budget must be >= minimum budget',
    path: ['budgetMax'],
  }),
});

const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    description: z.string().min(10).optional(),
    category: z.enum(['coding', 'design', 'writing', 'delivery', 'cleaning', 'moving', 'errands', 'tutoring', 'repair', 'other']).optional(),
    type: z.enum(['online', 'in_person']).optional(),
    budgetMin: z.number().positive().optional(),
    budgetMax: z.number().positive().optional(),
    locationLat: z.number().nullable().optional(),
    locationLng: z.number().nullable().optional(),
    locationAddress: z.string().max(500).nullable().optional(),
    deadline: z.string().datetime().nullable().optional(),
  }),
});

const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['open', 'assigned', 'in_progress', 'in_review', 'completed', 'cancelled']),
  }),
});

const createBidSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
    message: z.string().min(10).max(2000),
  }),
});

const sendMessageSchema = z.object({
  body: z.object({
    receiverId: z.string().uuid(),
    content: z.string().min(1).max(5000),
  }),
});

const createReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(2000).optional(),
  }),
});

// Task CRUD
router.post('/', authenticate, validate(createTaskSchema), (req, res, next) => taskController.create(req, res, next));
router.get('/', (req, res, next) => taskController.list(req, res, next));
router.get('/my/posted', authenticate, (req, res, next) => taskController.getMyPosted(req, res, next));
router.get('/my/assigned', authenticate, (req, res, next) => taskController.getMyAssigned(req, res, next));
router.get('/:id', (req, res, next) => taskController.getById(req, res, next));
router.put('/:id', authenticate, validate(updateTaskSchema), (req, res, next) => taskController.update(req, res, next));
router.patch('/:id/status', authenticate, validate(updateStatusSchema), (req, res, next) => taskController.updateStatus(req, res, next));
router.delete('/:id', authenticate, (req, res, next) => taskController.delete(req, res, next));

// Bids on tasks
router.post('/:id/bids', authenticate, validate(createBidSchema), (req, res, next) => bidController.create(req, res, next));
router.get('/:id/bids', authenticate, (req, res, next) => bidController.listForTask(req, res, next));

// Messages on tasks
router.get('/:id/messages', authenticate, (req, res, next) => messageController.getTaskMessages(req, res, next));
router.post('/:id/messages', authenticate, validate(sendMessageSchema), (req, res, next) => messageController.send(req, res, next));

// Reviews on tasks
router.post('/:id/reviews', authenticate, validate(createReviewSchema), (req, res, next) => reviewController.create(req, res, next));
router.get('/:id/reviews', (req, res, next) => reviewController.getForTask(req, res, next));

export default router;
