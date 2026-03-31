import type { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearAuthTokens, getAuthTokens, setAuthTokens } from '../../entities/auth/auth-storage';
import { httpClient, setUnauthorizedHandler } from './http';

describe('httpClient refresh flow', () => {
  const originalAdapter = httpClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    httpClient.defaults.adapter = originalAdapter;
    setUnauthorizedHandler(null);
    clearAuthTokens();
  });

  it('refreshes tokens and retries the request', async () => {
    setAuthTokens({
      accessToken: 'expired-token',
      refreshToken: 'refresh-token',
    });

    const adapter = vi.fn(async (config: AxiosRequestConfig): Promise<AxiosResponse> => {
      if (config.url === '/auth/refresh') {
        return {
          data: {
            data: {
              accessToken: 'new-access-token',
              refreshToken: 'new-refresh-token',
            },
          },
          status: 200,
          statusText: 'OK',
          headers: {},
          config: config as InternalAxiosRequestConfig,
        };
      }

      if (config.headers?.Authorization === 'Bearer expired-token') {
        return Promise.reject({
          config,
          response: {
            status: 401,
          },
        });
      }

      return {
        data: {
          data: {
            ok: true,
          },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: config as InternalAxiosRequestConfig,
      };
    });

    httpClient.defaults.adapter = adapter;

    const response = await httpClient.get('/tasks');

    expect(response.data.data.ok).toBe(true);
    expect(getAuthTokens()).toEqual({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });
  });

  it('clears auth state when refresh fails', async () => {
    setAuthTokens({
      accessToken: 'expired-token',
      refreshToken: 'refresh-token',
    });
    const unauthorizedHandler = vi.fn();
    setUnauthorizedHandler(unauthorizedHandler);

    httpClient.defaults.adapter = vi.fn(async (config: AxiosRequestConfig): Promise<AxiosResponse> => {
      if (config.url === '/auth/refresh') {
        return Promise.reject({
          config,
          response: {
            status: 401,
          },
        });
      }

      return Promise.reject({
        config,
        response: {
          status: 401,
        },
      });
    });

    await expect(httpClient.get('/tasks')).rejects.toBeDefined();
    expect(getAuthTokens()).toBeNull();
    expect(unauthorizedHandler).toHaveBeenCalledTimes(1);
  });
});
