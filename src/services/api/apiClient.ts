import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import { apiConfig } from "@/config/api";
import { ensureValidAccessToken, getAuthSession, useAuthStore } from "@/services/auth/authStore";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Array<{ detail?: string; message?: string }>;
}

interface AuthAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuthRefresh?: boolean;
}

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

export const apiClient = axios.create({
  baseURL: apiConfig.baseUrl,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

function isAuthEndpoint(url?: string) {
  if (!url) {
    return false;
  }

  return [
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/refresh",
    "/api/v1/auth/logout",
    "/api/v1/auth/forgot-password",
    "/api/v1/auth/reset-password",
    "/api/v1/auth/email-verification",
    "/api/v1/auth/oauth2/exchange",
  ].some((endpoint) => url.includes(endpoint));
}

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const authConfig = config as AuthAxiosRequestConfig;

  if (authConfig.skipAuthRefresh || isAuthEndpoint(authConfig.url)) {
    return authConfig;
  }

  const authState = useAuthStore.getState();
  const token = authState.accessToken
    ? authState.isTokenExpired()
      ? await ensureValidAccessToken()
      : getAuthSession()?.accessToken
    : null;

  if (token) {
    authConfig.headers.Authorization = `Bearer ${token}`;
  }

  return authConfig;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AuthAxiosRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.skipAuthRefresh ||
      isAuthEndpoint(originalRequest.url)
    ) {
      throw error;
    }

    originalRequest._retry = true;

    try {
      const token = await ensureValidAccessToken();
      if (token) {
        originalRequest.headers.Authorization = `Bearer ${token}`;
      }
      return apiClient.request(originalRequest);
    } catch (refreshError) {
      useAuthStore.getState().clearAuth();
      throw refreshError;
    }
  },
);

function toApiClientError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 0;
    const payload = error.response?.data as Partial<ApiResponse<unknown>> | undefined;
    const message =
      payload?.message ||
      payload?.errors?.[0]?.detail ||
      payload?.errors?.[0]?.message ||
      error.message ||
      "Không thể kết nối đến máy chủ.";

    return new ApiClientError(message, status);
  }

  return new ApiClientError("Không thể kết nối đến máy chủ.", 0);
}

export async function apiRequest<T>(config: AxiosRequestConfig & { skipAuthRefresh?: boolean }) {
  try {
    const response = await apiClient.request<ApiResponse<T>>(config);
    const payload = response.data;

    if (!payload.success) {
      throw new ApiClientError(payload.message || "Yêu cầu không thành công.", response.status);
    }

    return payload.data;
  } catch (error) {
    throw toApiClientError(error);
  }
}
