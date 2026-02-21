import { Prisma, TaskStatus, TaskCategory, TaskType } from '@prisma/client';
import prisma from '../config/database';
import { AppError, NotFoundError, ForbiddenError } from '../utils/errors';

interface CreateTaskData {
  title: string;
  description: string;
  category: TaskCategory;
  type: TaskType;
  budgetMin: number;
  budgetMax: number;
  locationLat?: number;
  locationLng?: number;
  locationAddress?: string;
  deadline?: string;
}

interface TaskFilters {
  status?: TaskStatus;
  category?: TaskCategory;
  type?: TaskType;
  search?: string;
  minBudget?: number;
  maxBudget?: number;
}

export class TaskService {
  async create(posterId: string, data: CreateTaskData) {
    const task = await prisma.task.create({
      data: {
        posterId,
        title: data.title,
        description: data.description,
        category: data.category,
        type: data.type,
        budgetMin: new Prisma.Decimal(data.budgetMin),
        budgetMax: new Prisma.Decimal(data.budgetMax),
        locationLat: data.locationLat ? new Prisma.Decimal(data.locationLat) : null,
        locationLng: data.locationLng ? new Prisma.Decimal(data.locationLng) : null,
        locationAddress: data.locationAddress,
        deadline: data.deadline ? new Date(data.deadline) : null,
      },
      include: {
        poster: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true } },
      },
    });
    return task;
  }

  async list(filters: TaskFilters, page: number = 1, limit: number = 20) {
    const where: Prisma.TaskWhereInput = {};

    if (filters.status) where.status = filters.status;
    if (filters.category) where.category = filters.category;
    if (filters.type) where.type = filters.type;

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.minBudget || filters.maxBudget) {
      where.budgetMax = {};
      if (filters.minBudget) where.budgetMax.gte = new Prisma.Decimal(filters.minBudget);
      if (filters.maxBudget) where.budgetMax.lte = new Prisma.Decimal(filters.maxBudget);
    }

    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          poster: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true } },
          _count: { select: { bids: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    return {
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(taskId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        poster: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true, ratingCount: true } },
        executor: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true, ratingCount: true } },
        _count: { select: { bids: true } },
      },
    });
    if (!task) {
      throw new NotFoundError('Task');
    }
    return task;
  }

  async update(taskId: string, userId: string, data: Partial<CreateTaskData>) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');
    if (task.posterId !== userId) throw new ForbiddenError('Only the task poster can edit this task');
    if (task.status !== 'open') throw new AppError('Can only edit open tasks', 400);

    const updateData: Prisma.TaskUpdateInput = {};
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.category) updateData.category = data.category;
    if (data.type) updateData.type = data.type;
    if (data.budgetMin !== undefined) updateData.budgetMin = new Prisma.Decimal(data.budgetMin);
    if (data.budgetMax !== undefined) updateData.budgetMax = new Prisma.Decimal(data.budgetMax);
    if (data.locationLat !== undefined) updateData.locationLat = data.locationLat ? new Prisma.Decimal(data.locationLat) : null;
    if (data.locationLng !== undefined) updateData.locationLng = data.locationLng ? new Prisma.Decimal(data.locationLng) : null;
    if (data.locationAddress !== undefined) updateData.locationAddress = data.locationAddress;
    if (data.deadline !== undefined) updateData.deadline = data.deadline ? new Date(data.deadline) : null;

    return prisma.task.update({
      where: { id: taskId },
      data: updateData,
      include: {
        poster: { select: { id: true, fullName: true, avatarUrl: true, ratingAvg: true } },
      },
    });
  }

  async updateStatus(taskId: string, userId: string, status: TaskStatus) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');

    // Validate status transitions and permissions
    const validTransitions: Record<string, { nextStatuses: TaskStatus[]; allowedRole: 'poster' | 'executor' | 'both' }> = {
      open: { nextStatuses: ['cancelled'], allowedRole: 'poster' },
      assigned: { nextStatuses: ['in_progress', 'cancelled'], allowedRole: 'both' },
      in_progress: { nextStatuses: ['in_review', 'cancelled'], allowedRole: 'both' },
      in_review: { nextStatuses: ['completed', 'in_progress'], allowedRole: 'poster' },
      completed: { nextStatuses: [], allowedRole: 'poster' },
      cancelled: { nextStatuses: [], allowedRole: 'poster' },
    };

    const transition = validTransitions[task.status];
    if (!transition || !transition.nextStatuses.includes(status)) {
      throw new AppError(`Cannot transition from ${task.status} to ${status}`, 400);
    }

    const isPoster = task.posterId === userId;
    const isExecutor = task.executorId === userId;

    if (transition.allowedRole === 'poster' && !isPoster) {
      throw new ForbiddenError('Only the task poster can perform this action');
    }
    if (transition.allowedRole === 'executor' && !isExecutor) {
      throw new ForbiddenError('Only the task executor can perform this action');
    }
    if (transition.allowedRole === 'both' && !isPoster && !isExecutor) {
      throw new ForbiddenError('Only the task poster or executor can perform this action');
    }

    return prisma.task.update({
      where: { id: taskId },
      data: { status },
      include: {
        poster: { select: { id: true, fullName: true, avatarUrl: true } },
        executor: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });
  }

  async delete(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');
    if (task.posterId !== userId) throw new ForbiddenError('Only the task poster can delete this task');
    if (task.status !== 'open') throw new AppError('Can only delete open tasks', 400);

    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'cancelled' },
    });
  }

  async getMyPosted(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where: { posterId: userId },
        include: {
          _count: { select: { bids: true } },
          executor: { select: { id: true, fullName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.task.count({ where: { posterId: userId } }),
    ]);

    return {
      data: tasks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getMyAssigned(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where: { executorId: userId },
        include: {
          poster: { select: { id: true, fullName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.task.count({ where: { executorId: userId } }),
    ]);

    return {
      data: tasks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}

export const taskService = new TaskService();
