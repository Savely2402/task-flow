import { httpClient } from '../../shared/api/http';
import type { AuthCredentials, AuthSession, User } from './auth-types';

interface ApiResponse<T> {
  data: T;
}

export async function login(credentials: AuthCredentials): Promise<AuthSession> {
  const response = await httpClient.post<ApiResponse<AuthSession>>('/auth/login', credentials);

  return response.data.data;
}

export async function register(credentials: AuthCredentials): Promise<AuthSession> {
  const response = await httpClient.post<ApiResponse<AuthSession>>('/auth/register', credentials);

  return response.data.data;
}

export async function getCurrentUser(): Promise<User> {
  const response = await httpClient.get<ApiResponse<User>>('/auth/me');

  return response.data.data;
}

export async function logout(): Promise<void> {
  await httpClient.post('/auth/logout');
}
