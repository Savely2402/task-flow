import { httpClient } from '../../shared/api/http';
import type { Category } from './category-types';

interface ApiResponse<T> {
  data: T;
}

export async function getCategories(): Promise<Category[]> {
  const response = await httpClient.get<ApiResponse<Category[]>>('/categories');

  return response.data.data;
}

export async function createCategory(payload: { name: string }): Promise<Category> {
  const response = await httpClient.post<ApiResponse<Category>>('/categories', payload);

  return response.data.data;
}

export async function updateCategory(categoryId: string, payload: { name: string }): Promise<Category> {
  const response = await httpClient.patch<ApiResponse<Category>>(`/categories/${categoryId}`, payload);

  return response.data.data;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await httpClient.delete(`/categories/${categoryId}`);
}
