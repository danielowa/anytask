import { useEffect } from 'react';
import { useTaskStore } from '../store/taskStore';
import { TaskFilters } from '../types';

export function useTasks(filters?: TaskFilters) {
  const store = useTaskStore();

  useEffect(() => {
    store.fetchTasks(filters);
  }, []);

  return store;
}

export function useTaskDetail(taskId: string) {
  const { currentTask, isLoading, error, fetchTask } = useTaskStore();

  useEffect(() => {
    fetchTask(taskId);
  }, [taskId]);

  return { task: currentTask, isLoading, error };
}
