import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { userService } from '../services/user.service';

export class UserController {
  async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.getProfile(req.userId!);
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  async updateMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.updateProfile(req.userId!, req.body);
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  async getPublicProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await userService.getPublicProfile(req.params.id);
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  async getUserReviews(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await userService.getUserReviews(req.params.id, page, limit);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

export const userController = new UserController();
