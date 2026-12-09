import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { createElement } from 'react';
import { toast } from 'react-toastify';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface ApiErrorBody {
  message?: string;
  code?: string;
  details?: {
    suspensionReason?: string;
  };
}

let refreshPromise: Promise<void> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorizedCallback(callback: (() => void) | null): void {
  onUnauthorizedCallback = callback;
}

function handleAccountSuspendedError(error: AxiosError<ApiErrorBody>): boolean {
  if (error.response?.status !== 403 || error.response.data?.code !== 'ACCOUNT_SUSPENDED') {
    return false;
  }

  const reason = error.response.data.details?.suspensionReason ?? 'No reason provided';
  toast.error(
    createElement(
      'div',
      null,
      createElement('div', null, createElement('strong', null, 'Your account has been suspended.')),
      createElement('div', { className: 'small mt-1' }, `Reason: ${reason}`),
    ),
    { toastId: 'account-suspended', autoClose: 6000 },
  );

  onUnauthorizedCallback?.();
  return true;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url ?? '';
    const isLoginRequest = requestUrl.includes('/auth/login');

    if (!isLoginRequest && handleAccountSuspendedError(error)) {
      return Promise.reject(error);
    }

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const isAuthEndpoint =
      isLoginRequest ||
      requestUrl.includes('/auth/refresh') ||
      requestUrl.includes('/auth/logout');

    if (originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = apiClient
          .post('/auth/refresh')
          .then(() => undefined)
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;
      return apiClient(originalRequest);
    } catch (refreshError) {
      if (axios.isAxiosError<ApiErrorBody>(refreshError)) {
        handleAccountSuspendedError(refreshError);
      }
      onUnauthorizedCallback?.();
      return Promise.reject(refreshError);
    }
  },
);
