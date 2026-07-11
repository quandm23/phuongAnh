import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { apiConfig } from "@/config/api";
import { getAuthSession } from "@/services/auth/authStore";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Array<{ detail?: string; message?: string }>;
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
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthSession()?.accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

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

export async function apiRequest<T>(config: AxiosRequestConfig) {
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
