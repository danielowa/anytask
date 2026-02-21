import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

const userPublicSelect = {
  id: true,
  email: true,
  fullName: true,
  avatarUrl: true,
  bio: true,
  phone: true,
  ratingAvg: true,
  ratingCount: true,
  isVerified: true,
  createdAt: true,
};

export class UserService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: userPublicSelect,
    });
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async updateProfile(userId: string, data: { fullName?: string; bio?: string; phone?: string; avatarUrl?: string }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: userPublicSelect,
    });
    return user;
  }

  async getPublicProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
        ratingAvg: true,
        ratingCount: true,
        isVerified: true,
        createdAt: true,
      },
    });
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async getUserReviews(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { revieweeId: userId },
        include: {
          reviewer: { select: { id: true, fullName: true, avatarUrl: true } },
          task: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({ where: { revieweeId: userId } }),
    ]);

    return {
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const userService = new UserService();
