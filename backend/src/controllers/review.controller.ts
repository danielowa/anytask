import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { reviewService } from '../services/review.service';

export class ReviewController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const review = await reviewService.create(req.params.id, req.userId!, req.body);
      res.status(201).json(review);
    } catch (err) {
      next(err);
    }
  }

  async getForTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const reviews = await reviewService.getForTask(req.params.id);
      res.json(reviews);
    } catch (err) {
      next(err);
    }
  }
}

export const reviewController = new ReviewController();
