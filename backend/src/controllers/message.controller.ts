import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { messageService } from '../services/message.service';

export class MessageController {
  async getTaskMessages(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const result = await messageService.getTaskMessages(req.params.id, req.userId!, page, limit);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async send(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const message = await messageService.send(
        req.params.id,
        req.userId!,
        req.body.receiverId,
        req.body.content
      );
      res.status(201).json(message);
    } catch (err) {
      next(err);
    }
  }

  async getConversations(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const conversations = await messageService.getConversations(req.userId!);
      res.json(conversations);
    } catch (err) {
      next(err);
    }
  }
}

export const messageController = new MessageController();
