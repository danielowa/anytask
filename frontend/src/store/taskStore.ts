import { create } from 'zustand';
import { Task, TaskFilters, PaginatedResponse, CreateTaskInput } from '../types';
import { taskService } from '../services/tasks';

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  myPostedTasks: Task[];
  myAssignedTasks: Task[];
  filters: TaskFilters;
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
  isLoading: boolean;
  error: string | null;

  fetchTasks: (filters?: TaskFilters) => Promise<void>;
  fetchMoreTasks: () => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, updates: Partial<CreateTaskInput>) => Promise<void>;
  updateTaskStatus: (id: string, status: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  fetchMyPostedTasks: () => Promise<void>;
  fetchMyAssignedTasks: () => Promise<void>;
  setFilters: (filters: TaskFilters) => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  currentTask: null,
  myPostedTasks: [],
  myAssignedTasks: [],
  filters: { page: 1, limit: 20 },
  pagination: { total: 0, page: 1, limit: 20, total_pages: 0 },
  isLoading: false,
  error: null,

  fetchTasks: async (filters?: TaskFilters) => {
    set({ isLoading: true, error: null });
    try {
      const mergedFilters = { ...get().filters, ...filters, page: filters?.page || 1 };
      const response: PaginatedResponse<Task> = await taskService.getTasks(mergedFilters);
      set({
        tasks: response.data,
        filters: mergedFilters,
        pagination: {
          total: response.total,
          page: response.page,
          limit: response.limit,
          total_pages: response.total_pages,
        },
        isLoading: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch tasks.';
      set({ error: message, isLoading: false });
    }
  },

  fetchMoreTasks: async () => {
    const { pagination, filters, tasks } = get();
    if (pagination.page >= pagination.total_pages) return;

    const nextPage = pagination.page + 1;
    try {
      const response = await taskService.getTasks({ ...filters, page: nextPage });
      set({
        tasks: [...tasks, ...response.data],
        pagination: {
          total: response.total,
          page: response.page,
          limit: response.limit,
          total_pages: response.total_pages,
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load more tasks.';
      set({ error: message });
    }
  },

  fetchTask: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const task = await taskService.getTask(id);
      set({ currentTask: task, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch task.';
      set({ error: message, isLoading: false });
    }
  },

  createTask: async (input: CreateTaskInput) => {
    set({ isLoading: true, error: null });
    try {
      const task = await taskService.createTask(input);
      set((state) => ({
        tasks: [task, ...state.tasks],
        isLoading: false,
      }));
      return task;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create task.';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  updateTask: async (id: string, updates: Partial<CreateTaskInput>) => {
    try {
      const task = await taskService.updateTask(id, updates);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? task : t)),
        currentTask: state.currentTask?.id === id ? task : state.currentTask,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update task.';
      set({ error: message });
      throw err;
    }
  },

  updateTaskStatus: async (id: string, status: string) => {
    try {
      const task = await taskService.updateTaskStatus(id, status);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? task : t)),
        currentTask: state.currentTask?.id === id ? task : state.currentTask,
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update task status.';
      set({ error: message });
      throw err;
    }
  },

  deleteTask: async (id: string) => {
    try {
      await taskService.deleteTask(id);
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        myPostedTasks: state.myPostedTasks.filter((t) => t.id !== id),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete task.';
      set({ error: message });
      throw err;
    }
  },

  fetchMyPostedTasks: async () => {
    try {
      const tasks = await taskService.getMyPostedTasks();
      set({ myPostedTasks: tasks });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch posted tasks.';
      set({ error: message });
    }
  },

  fetchMyAssignedTasks: async () => {
    try {
      const tasks = await taskService.getMyAssignedTasks();
      set({ myAssignedTasks: tasks });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch assigned tasks.';
      set({ error: message });
    }
  },

  setFilters: (filters: TaskFilters) => set({ filters }),

  clearError: () => set({ error: null }),
}));
