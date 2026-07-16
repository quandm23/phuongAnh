import { buildApiUrl } from "@/config/api";
import { apiRequest, ApiClientError } from "@/services/api/apiClient";
import {
  getAuthSession,
  updateAuthScholar,
  useAuthStore,
} from "@/services/auth/authStore";
import type { Scholar } from "@/types/app";

export { ApiClientError };

interface RegisterResponseDto {
  email: string;
  verificationEmailRequested: boolean;
  scholarProfileCreated: boolean;
}

export interface RegisterResult {
  email: string;
  verificationEmailRequested: boolean;
  scholarProfileCreated: boolean;
}

export function getStoredAuthSession() {
  return getAuthSession();
}

export function updateStoredScholar(updatedScholar: Scholar) {
  updateAuthScholar(updatedScholar);
}

export function clearStoredAuthSession() {
  useAuthStore.getState().clearAuth();
}

export async function registerWithPassword(
  fullName: string,
  email: string,
  password: string,
) {
  const response = await apiRequest<RegisterResponseDto>({
    url: "/api/v1/auth/register",
    method: "POST",
    data: {
      fullName,
      email,
      password,
      confirmPassword: password,
    },
  });

  return {
    email: response.email,
    verificationEmailRequested: response.verificationEmailRequested,
    scholarProfileCreated: response.scholarProfileCreated,
  } satisfies RegisterResult;
}

export async function verifyEmailWithToken(token: string) {
  await apiRequest<void>({
    url: "/api/v1/auth/email-verification/confirm",
    method: "POST",
    data: { token },
  });
}

export async function requestPasswordReset(email: string) {
  await apiRequest<void>({
    url: "/api/v1/auth/forgot-password",
    method: "POST",
    data: { email },
  });
}

export async function resetPasswordWithToken(token: string, newPassword: string) {
  await apiRequest<void>({
    url: "/api/v1/auth/reset-password",
    method: "POST",
    data: { token, newPassword },
  });
}

export async function loginWithPassword(
  email: string,
  password: string,
  fallbackScholar?: Scholar,
) {
  return useAuthStore.getState().login(email, password, fallbackScholar);
}

export async function logoutCurrentSession() {
  await useAuthStore.getState().logout();
}

export function getGoogleLoginUrl() {
  return buildApiUrl("/api/v1/auth/google");
}
