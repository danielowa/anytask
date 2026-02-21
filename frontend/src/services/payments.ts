import api from './api';
import { Payment } from '../types';

export const paymentService = {
  async createPaymentIntent(taskId: string): Promise<{ client_secret: string }> {
    const { data } = await api.post<{ client_secret: string }>('/payments/create-intent', {
      task_id: taskId,
    });
    return data;
  },

  async confirmPayment(taskId: string, paymentIntentId: string): Promise<Payment> {
    const { data } = await api.post<Payment>('/payments/confirm', {
      task_id: taskId,
      payment_intent_id: paymentIntentId,
    });
    return data;
  },

  async releasePayment(paymentId: string): Promise<Payment> {
    const { data } = await api.post<Payment>(`/payments/${paymentId}/release`);
    return data;
  },
};
