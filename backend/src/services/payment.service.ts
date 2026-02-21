import { Prisma } from '@prisma/client';
import prisma from '../config/database';
import { AppError, NotFoundError, ForbiddenError } from '../utils/errors';

const PLATFORM_FEE_PERCENT = 10;

export class PaymentService {
  async createPaymentIntent(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundError('Task');
    if (task.posterId !== userId) throw new ForbiddenError('Only the task poster can create a payment');
    if (!task.finalPrice) throw new AppError('Task price not set yet', 400);
    if (task.status !== 'assigned') throw new AppError('Task must be assigned before payment', 400);

    const existing = await prisma.payment.findUnique({ where: { taskId } });
    if (existing) throw new AppError('Payment already exists for this task', 409);

    const amount = Number(task.finalPrice);
    const platformFee = amount * (PLATFORM_FEE_PERCENT / 100);

    const payment = await prisma.payment.create({
      data: {
        taskId,
        payerId: userId,
        payeeId: task.executorId!,
        amount: new Prisma.Decimal(amount),
        platformFee: new Prisma.Decimal(platformFee),
        status: 'pending',
        stripePaymentId: `pi_mock_${Date.now()}`, // Mock for dev
      },
    });

    return {
      payment,
      clientSecret: `mock_secret_${payment.id}`, // Mock for dev
    };
  }

  async confirmPayment(taskId: string, userId: string) {
    const payment = await prisma.payment.findUnique({ where: { taskId } });
    if (!payment) throw new NotFoundError('Payment');
    if (payment.payerId !== userId) throw new ForbiddenError('Only the payer can confirm');
    if (payment.status !== 'pending') throw new AppError('Payment is not in pending state', 400);

    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'held' },
    });

    // Update task status to in_progress
    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'in_progress' },
    });

    await prisma.notification.create({
      data: {
        userId: payment.payeeId,
        type: 'payment',
        title: 'Payment held in escrow',
        body: `Payment of $${payment.amount} is held in escrow for your task`,
        data: { taskId, paymentId: payment.id },
      },
    });

    return updated;
  }

  async releasePayment(paymentId: string, userId: string) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { task: true },
    });
    if (!payment) throw new NotFoundError('Payment');
    if (payment.payerId !== userId) throw new ForbiddenError('Only the payer can release payment');
    if (payment.status !== 'held') throw new AppError('Payment must be in held status to release', 400);

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'released' },
    });

    // Mark task as completed
    await prisma.task.update({
      where: { id: payment.taskId },
      data: { status: 'completed' },
    });

    await prisma.notification.create({
      data: {
        userId: payment.payeeId,
        type: 'payment',
        title: 'Payment released!',
        body: `Payment of $${Number(payment.amount) - Number(payment.platformFee)} has been released to you`,
        data: { taskId: payment.taskId, paymentId: payment.id },
      },
    });

    return updated;
  }

  async getPaymentByTask(taskId: string, userId: string) {
    const payment = await prisma.payment.findUnique({
      where: { taskId },
      include: {
        task: { select: { id: true, title: true, posterId: true, executorId: true } },
      },
    });
    if (!payment) throw new NotFoundError('Payment');
    if (payment.payerId !== userId && payment.payeeId !== userId) {
      throw new ForbiddenError('You are not a participant in this payment');
    }
    return payment;
  }
}

export const paymentService = new PaymentService();
