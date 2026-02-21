import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { taskService } from '../services/task.service';

export class TaskController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.create(req.userId!, req.body);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  }

  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const filters = {
        status: req.query.status as string | undefined,
        category: req.query.category as string | undefined,
        type: req.query.type as string | undefined,
        search: req.query.search as string | undefined,
        minBudget: req.query.minBudget ? parseFloat(req.query.minBudget as string) : undefined,
        maxBudget: req.query.maxBudget ? parseFloat(req.query.maxBudget as string) : undefined,
      };
      const result = await taskService.list(filters as any, page, limit);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.getById(req.params.id);
      res.json(task);
    } catch (err) {
      next(err);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.update(req.params.id, req.userId!, req.body);
      res.json(task);
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.updateStatus(req.params.id, req.userId!, req.body.status);
      res.json(task);
    } catch (err) {
      next(err);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await taskService.delete(req.params.id, req.userId!);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }

  async getMyPosted(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await taskService.getMyPosted(req.userId!, page, limit);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async getMyAssigned(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await taskService.getMyAssigned(req.userId!, page, limit);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

export const taskController = new TaskController();
