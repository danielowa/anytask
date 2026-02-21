import api from './api';
import { Conversation, Message } from '../types';

export const messageService = {
  async getConversations(): Promise<Conversation[]> {
    const { data } = await api.get<Conversation[]>('/conversations');
    return data;
  },

  async getMessages(taskId: string): Promise<Message[]> {
    const { data } = await api.get<Message[]>(`/tasks/${taskId}/messages`);
    return data;
  },

  async sendMessage(taskId: string, content: string): Promise<Message> {
    const { data } = await api.post<Message>(`/tasks/${taskId}/messages`, {
      content,
    });
    return data;
  },
};
