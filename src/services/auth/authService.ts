import { buildApiUrl } from "@/config/api";
import { apiRequest, ApiClientError } from "@/services/api/apiClient";
import {
  getAuthSession,
  setAuthSession,
  updateAuthScholar,
  type AuthUserDto,
} from "@/services/auth/authStore";
import type { Scholar } from "@/types/app";

export { ApiClientError };

const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80";

interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: AuthUserDto;
}

interface RegisterResponseDto {
  email: string;
  verificationEmailRequested: boolean;
  scholarProfileCreated: boolean;
}

interface ScholarVerificationDto {
  status: "PENDING" | "VERIFIED" | "REJECTED";
  verified: boolean;
  verifiedAt: string | null;
}

interface ScholarProfileDto {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;
  displayName: string | null;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  university: string | null;
  major: string | null;
  verification: ScholarVerificationDto;
}

export interface RegisterResult {
  email: string;
  verificationEmailRequested: boolean;
  scholarProfileCreated: boolean;
}

function deriveScholarName(email: string) {
  return email.split("@")[0]?.replace(/[._-]+/g, " ").trim() || "Học giả Tinh Hoa";
}

function mapScholar(
  authUser: AuthUserDto,
  profile: ScholarProfileDto | null,
  fallbackScholar?: Scholar,
): Scholar {
  const verified = profile?.verification?.status === "VERIFIED";

  return {
    id: profile?.id || fallbackScholar?.id || authUser.id,
    name: profile?.fullName?.trim() || fallbackScholar?.name || deriveScholarName(authUser.email),
    avatar: profile?.avatarUrl || fallbackScholar?.avatar || DEFAULT_AVATAR_URL,
    email: profile?.email || authUser.email,
    province: fallbackScholar?.province || "Việt Nam",
    school: profile?.university || fallbackScholar?.school || "Cộng đồng học giả FPT",
    desiredMajor: profile?.major || fallbackScholar?.desiredMajor || "Hồ sơ chưa cập nhật",
    interestField: profile?.headline || fallbackScholar?.interestField || "Học giả YOU BELONG",
    intro: profile?.bio || fallbackScholar?.intro || "Chào mừng bạn đến với cộng đồng YOU BELONG.",
    direction:
      fallbackScholar?.direction ||
      "Cập nhật hồ sơ để hoàn thiện định hướng phát triển của bạn.",
    verified,
    badge: verified,
    qrCode: fallbackScholar?.qrCode,
    emailScreenshot: fallbackScholar?.emailScreenshot,
    connections: fallbackScholar?.connections || [],
  };
}

export function getStoredAuthSession() {
  return getAuthSession();
}

export function updateStoredScholar(updatedScholar: Scholar) {
  updateAuthScholar(updatedScholar);
}

export function clearStoredAuthSession() {
  setAuthSession(null);
}

async function fetchMyProfile(accessToken: string) {
  try {
    return await apiRequest<ScholarProfileDto>({
      url: "/api/v1/scholars/me",
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return null;
    }
    throw error;
  }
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
  const authResponse = await apiRequest<AuthResponseDto>({
    url: "/api/v1/auth/login",
    method: "POST",
    data: { email, password },
  });

  const profile = await fetchMyProfile(authResponse.accessToken);
  const scholar = mapScholar(authResponse.user, profile, fallbackScholar);

  setAuthSession({
    accessToken: authResponse.accessToken,
    refreshToken: authResponse.refreshToken,
    expiresIn: authResponse.expiresIn,
    tokenType: authResponse.tokenType,
    user: authResponse.user,
    scholar,
  });

  return scholar;
}

export async function logoutCurrentSession() {
  const session = getStoredAuthSession();
  if (!session) {
    clearStoredAuthSession();
    return;
  }

  try {
    await apiRequest<void>({
      url: "/api/v1/auth/logout",
      method: "POST",
      data: { refreshToken: session.refreshToken },
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
  } catch {
    // Best-effort logout: in-memory session is cleared even if the backend call fails.
  } finally {
    clearStoredAuthSession();
  }
}

export function getGoogleLoginUrl() {
  return buildApiUrl("/api/v1/auth/google");
}
