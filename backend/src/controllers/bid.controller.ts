import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { bidService } from '../services/bid.service';

export class BidController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const bid = await bidService.create(req.params.id, req.userId!, req.body);
      res.status(201).json(bid);
    } catch (err) {
      next(err);
    }
  }

  async listForTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const bids = await bidService.listForTask(req.params.id, req.userId!);
      res.json(bids);
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const bid = await bidService.updateStatus(req.params.id, req.userId!, req.body.status);
      res.json(bid);
    } catch (err) {
      next(err);
    }
  }
}

export const bidController = new BidController();
