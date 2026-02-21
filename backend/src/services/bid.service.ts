import { Prisma } from '@prisma/client';
import prisma from '../config/database';
import { AppError, NotFoundError, ForbiddenError } from '../utils/errors';

export class BidService {
  async create(taskId: string, bidderId: string, data: { amount: number; message: string }) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');
    if (task.status !== 'open') throw new AppError('Can only bid on open tasks', 400);
    if (task.posterId === bidderId) throw new AppError('Cannot bid on your own task', 400);

    const existingBid = await prisma.bid.findUnique({
      where: { taskId_bidderId: { taskId, bidderId } },
    });
    if (existingBid) throw new AppError('You have already bid on this task', 409);

    const bid = await prisma.bid.create({
      data: {
        taskId,
        bidderId,
        amount: new Prisma.Decimal(data.amount),
        message: data.message,
      },
      include: {
        bidder: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true, ratingCount: true } },
      },
    });

    // Create notification for task poster
    await prisma.notification.create({
      data: {
        userId: task.posterId,
        type: 'bid_received',
        title: 'New bid received',
        body: `A new bid of $${data.amount} was placed on "${task.title}"`,
        data: { taskId, bidId: bid.id },
      },
    });

    return bid;
  }

  async listForTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');
    if (task.posterId !== userId) throw new ForbiddenError('Only the task poster can view all bids');

    return prisma.bid.findMany({
      where: { taskId },
      include: {
        bidder: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true, ratingCount: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(bidId: string, userId: string, status: 'accepted' | 'rejected' | 'withdrawn') {
    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: { task: true },
    });
    if (!bid) throw new NotFoundError('Bid');

    if (status === 'withdrawn') {
      if (bid.bidderId !== userId) throw new ForbiddenError('Only the bidder can withdraw a bid');
      if (bid.status !== 'pending') throw new AppError('Can only withdraw pending bids', 400);

      return prisma.bid.update({
        where: { id: bidId },
        data: { status: 'withdrawn' },
        include: {
          bidder: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      });
    }

    // Accept/reject - must be task poster
    if (bid.task.posterId !== userId) throw new ForbiddenError('Only the task poster can accept/reject bids');
    if (bid.status !== 'pending') throw new AppError('Can only accept/reject pending bids', 400);
    if (bid.task.status !== 'open') throw new AppError('Task is no longer accepting bids', 400);

    if (status === 'accepted') {
      // Accept this bid and reject all others, assign executor
      const [updatedBid] = await prisma.$transaction([
        prisma.bid.update({
          where: { id: bidId },
          data: { status: 'accepted' },
          include: {
            bidder: { select: { id: true, fullName: true, avatarUrl: true } },
          },
        }),
        prisma.bid.updateMany({
          where: { taskId: bid.taskId, id: { not: bidId }, status: 'pending' },
          data: { status: 'rejected' },
        }),
        prisma.task.update({
          where: { id: bid.taskId },
          data: {
            status: 'assigned',
            executorId: bid.bidderId,
            finalPrice: bid.amount,
          },
        }),
      ]);

      // Notify bidder
      await prisma.notification.create({
        data: {
          userId: bid.bidderId,
          type: 'bid_accepted',
          title: 'Bid accepted!',
          body: `Your bid on "${bid.task.title}" has been accepted`,
          data: { taskId: bid.taskId, bidId: bid.id },
        },
      });

      return updatedBid;
    }

    // Rejected
    return prisma.bid.update({
      where: { id: bidId },
      data: { status: 'rejected' },
      include: {
        bidder: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });
  }
}

export const bidService = new BidService();
