import api from './api';
import { Review } from '../types';

export const reviewService = {
  async createReview(
    taskId: string,
    input: { rating: number; comment?: string }
  ): Promise<Review> {
    const { data } = await api.post<Review>(`/tasks/${taskId}/reviews`, input);
    return data;
  },

  async getTaskReviews(taskId: string): Promise<Review[]> {
    const { data } = await api.get<Review[]>(`/tasks/${taskId}/reviews`);
    return data;
  },

  async getUserReviews(userId: string): Promise<Review[]> {
    const { data } = await api.get<Review[]>(`/users/${userId}/reviews`);
    return data;
  },
};
