import api from './api';
import { Bid, CreateBidInput } from '../types';

export const bidService = {
  async placeBid(taskId: string, input: CreateBidInput): Promise<Bid> {
    const { data } = await api.post<Bid>(`/tasks/${taskId}/bids`, input);
    return data;
  },

  async getTaskBids(taskId: string): Promise<Bid[]> {
    const { data } = await api.get<Bid[]>(`/tasks/${taskId}/bids`);
    return data;
  },

  async updateBid(bidId: string, status: 'accepted' | 'rejected' | 'withdrawn'): Promise<Bid> {
    const { data } = await api.patch<Bid>(`/bids/${bidId}`, { status });
    return data;
  },
};
