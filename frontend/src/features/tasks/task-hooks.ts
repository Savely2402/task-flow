import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createTask as createTaskRequest,
  deleteTask as deleteTaskRequest,
  getTasks,
  updateTask as updateTaskRequest,
} from '../../entities/task/task-api';
import type { TaskFilters, TaskFormValues } from '../../entities/task/task-types';

export function taskListQueryKey(filters: TaskFilters) {
  return ['tasks', filters] as const;
}

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: taskListQueryKey(filters),
    queryFn: () => getTasks(filters),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: TaskFormValues) => createTaskRequest(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, values }: { taskId: string; values: TaskFormValues }) =>
      updateTaskRequest(taskId, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTaskRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
