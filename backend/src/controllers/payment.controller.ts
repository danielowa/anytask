import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { paymentService } from '../services/payment.service';

export class PaymentController {
  async createIntent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await paymentService.createPaymentIntent(req.body.taskId, req.userId!);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }

  async confirm(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.confirmPayment(req.body.taskId, req.userId!);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }

  async release(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.releasePayment(req.params.id, req.userId!);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }

  async getByTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const payment = await paymentService.getPaymentByTask(req.params.taskId, req.userId!);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }
}

export const paymentController = new PaymentController();
