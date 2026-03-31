import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import { getAuthTokens, setAuthTokens, clearAuthTokens } from '../../entities/auth/auth-storage';
import { appConfig } from '../lib/config';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface ApiResponse<T> {
  data: T;
}

interface RefreshTokens {
  accessToken: string;
  refreshToken: string;
}

let refreshRequest: Promise<AxiosResponse<ApiResponse<RefreshTokens>>> | null = null;
let onUnauthorized: (() => void) | null = null;

export const httpClient = axios.create({
  baseURL: appConfig.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

httpClient.interceptors.request.use((config) => {
  const tokens = getAuthTokens();

  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const requestConfig = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const isRefreshRequest = requestConfig?.url?.includes('/auth/refresh');
    const isAuthRequest =
      requestConfig?.url?.includes('/auth/login') || requestConfig?.url?.includes('/auth/register');

    if (!requestConfig || status !== 401 || requestConfig._retry || isRefreshRequest || isAuthRequest) {
      throw error;
    }

    const tokens = getAuthTokens();

    if (!tokens?.refreshToken) {
      clearAuthTokens();
      onUnauthorized?.();
      throw error;
    }

    requestConfig._retry = true;

    if (!refreshRequest) {
      refreshRequest = httpClient.post<ApiResponse<RefreshTokens>>('/auth/refresh', {
        refreshToken: tokens.refreshToken,
      });
    }

    try {
      const activeRefreshRequest = refreshRequest;

      if (!activeRefreshRequest) {
        throw error;
      }

      const refreshResponse = await activeRefreshRequest;
      const refreshedTokens = refreshResponse.data.data;

      setAuthTokens({
        accessToken: refreshedTokens.accessToken,
        refreshToken: refreshedTokens.refreshToken,
      });

      requestConfig.headers.Authorization = `Bearer ${refreshedTokens.accessToken}`;

      return await httpClient(requestConfig);
    } catch (refreshError) {
      clearAuthTokens();
      onUnauthorized?.();
      throw refreshError;
    } finally {
      refreshRequest = null;
    }
  },
);
