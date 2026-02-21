import api from './api';
import { CreateTaskInput, PaginatedResponse, Task, TaskFilters } from '../types';

export const taskService = {
  async getTasks(filters?: TaskFilters): Promise<PaginatedResponse<Task>> {
    const { data } = await api.get<PaginatedResponse<Task>>('/tasks', {
      params: filters,
    });
    return data;
  },

  async getTask(id: string): Promise<Task> {
    const { data } = await api.get<Task>(`/tasks/${id}`);
    return data;
  },

  async createTask(input: CreateTaskInput): Promise<Task> {
    const { data } = await api.post<Task>('/tasks', input);
    return data;
  },

  async updateTask(id: string, updates: Partial<CreateTaskInput>): Promise<Task> {
    const { data } = await api.put<Task>(`/tasks/${id}`, updates);
    return data;
  },

  async updateTaskStatus(id: string, status: string): Promise<Task> {
    const { data } = await api.patch<Task>(`/tasks/${id}/status`, { status });
    return data;
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async getMyPostedTasks(): Promise<Task[]> {
    const { data } = await api.get<Task[]>('/tasks/my/posted');
    return data;
  },

  async getMyAssignedTasks(): Promise<Task[]> {
    const { data } = await api.get<Task[]>('/tasks/my/assigned');
    return data;
  },
};
