import { httpClient } from '../../shared/api/http';
import type { Task, TaskFilters, TaskFormValues, TaskListResponse } from './task-types';

interface ApiResponse<T> {
  data: T;
}

function buildTaskPayload(values: TaskFormValues): {
  title: string;
  status: TaskFormValues['status'];
  priority: TaskFormValues['priority'];
  deadline?: string;
  categoryId?: string;
} {
  return {
    title: values.title.trim(),
    status: values.status,
    priority: values.priority,
    ...(values.deadline ? { deadline: values.deadline } : {}),
    ...(values.categoryId ? { categoryId: values.categoryId } : {}),
  };
}

export async function getTasks(filters: TaskFilters): Promise<TaskListResponse> {
  const response = await httpClient.get<ApiResponse<TaskListResponse>>('/tasks', {
    params: {
      page: filters.page,
      ...(filters.status !== 'all' ? { status: filters.status } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    },
  });

  return response.data.data;
}

export async function createTask(values: TaskFormValues): Promise<Task> {
  const response = await httpClient.post<ApiResponse<Task>>('/tasks', buildTaskPayload(values));

  return response.data.data;
}

export async function updateTask(taskId: string, values: TaskFormValues): Promise<Task> {
  const response = await httpClient.patch<ApiResponse<Task>>(`/tasks/${taskId}`, buildTaskPayload(values));

  return response.data.data;
}

export async function deleteTask(taskId: string): Promise<void> {
  await httpClient.delete(`/tasks/${taskId}`);
}
