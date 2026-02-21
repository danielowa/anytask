import prisma from '../config/database';
import { AppError, NotFoundError, ForbiddenError } from '../utils/errors';

export class ReviewService {
  async create(taskId: string, reviewerId: string, data: { rating: number; comment?: string }) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');
    if (task.status !== 'completed') throw new AppError('Can only review completed tasks', 400);

    if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
      throw new AppError('Rating must be an integer between 1 and 5', 400);
    }

    const isPoster = task.posterId === reviewerId;
    const isExecutor = task.executorId === reviewerId;

    if (!isPoster && !isExecutor) {
      throw new ForbiddenError('Only the poster or executor can leave a review');
    }

    const revieweeId = isPoster ? task.executorId! : task.posterId;

    const existing = await prisma.review.findUnique({
      where: { taskId_reviewerId: { taskId, reviewerId } },
    });
    if (existing) throw new AppError('You have already reviewed this task', 409);

    const review = await prisma.review.create({
      data: {
        taskId,
        reviewerId,
        revieweeId,
        rating: data.rating,
        comment: data.comment,
      },
      include: {
        reviewer: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    // Update reviewee's average rating
    const stats = await prisma.review.aggregate({
      where: { revieweeId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.user.update({
      where: { id: revieweeId },
      data: {
        ratingAvg: stats._avg.rating || 0,
        ratingCount: stats._count.rating,
      },
    });

    await prisma.notification.create({
      data: {
        userId: revieweeId,
        type: 'review',
        title: 'New review received',
        body: `You received a ${data.rating}-star review for "${task.title}"`,
        data: { taskId, reviewId: review.id },
      },
    });

    return review;
  }

  async getForTask(taskId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');

    return prisma.review.findMany({
      where: { taskId },
      include: {
        reviewer: { select: { id: true, fullName: true, avatarUrl: true } },
        reviewee: { select: { id: true, fullName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const reviewService = new ReviewService();
