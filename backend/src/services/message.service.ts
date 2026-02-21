import prisma from '../config/database';
import { AppError, NotFoundError, ForbiddenError } from '../utils/errors';

export class MessageService {
  async getTaskMessages(taskId: string, userId: string, page: number = 1, limit: number = 50) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');

    // Only poster and executor (or bidders) can view messages
    const isBidder = await prisma.bid.findFirst({ where: { taskId, bidderId: userId } });
    if (task.posterId !== userId && task.executorId !== userId && !isBidder) {
      throw new ForbiddenError('You are not a participant in this task');
    }

    const skip = (page - 1) * limit;
    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { taskId },
        include: {
          sender: { select: { id: true, fullName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.message.count({ where: { taskId } }),
    ]);

    // Mark messages as read
    await prisma.message.updateMany({
      where: { taskId, receiverId: userId, isRead: false },
      data: { isRead: true },
    });

    return {
      data: messages.reverse(),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async send(taskId: string, senderId: string, receiverId: string, content: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');

    // Validate participants
    const validParticipants = [task.posterId, task.executorId].filter(Boolean);
    const isBidder = await prisma.bid.findFirst({ where: { taskId, bidderId: senderId } });

    if (!validParticipants.includes(senderId) && !isBidder) {
      throw new ForbiddenError('You are not a participant in this task');
    }

    if (senderId === receiverId) {
      throw new AppError('Cannot send a message to yourself', 400);
    }

    const message = await prisma.message.create({
      data: {
        taskId,
        senderId,
        receiverId,
        content,
      },
      include: {
        sender: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: 'message',
        title: 'New message',
        body: content.substring(0, 100),
        data: { taskId, messageId: message.id },
      },
    });

    return message;
  }

  async getConversations(userId: string) {
    // Get tasks where user has messages
    const tasks = await prisma.task.findMany({
      where: {
        messages: {
          some: {
            OR: [{ senderId: userId }, { receiverId: userId }],
          },
        },
      },
      include: {
        poster: { select: { id: true, fullName: true, avatarUrl: true } },
        executor: { select: { id: true, fullName: true, avatarUrl: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: { select: { id: true, fullName: true } },
          },
        },
        _count: {
          select: {
            messages: {
              where: { receiverId: userId, isRead: false },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return tasks.map((task) => ({
      taskId: task.id,
      taskTitle: task.title,
      poster: task.poster,
      executor: task.executor,
      lastMessage: task.messages[0] || null,
      unreadCount: task._count.messages,
    }));
  }
}

export const messageService = new MessageService();
