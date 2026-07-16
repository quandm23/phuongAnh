import axios, { AxiosError } from "axios";
import { create } from "zustand";
import { apiConfig } from "@/config/api";
import { queryClient } from "@/services/query/queryClient";
import type { Scholar } from "@/types/app";

const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80";
const TOKEN_EXPIRY_SKEW_MS = 30_000;

export type AuthRole = "GUEST" | "MEMBER" | "MODERATOR" | "ADMIN" | "VERIFIED_SCHOLAR";

export interface AuthUserDto {
  id: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Array<{ detail?: string; message?: string }>;
}

interface AuthResponseDto {
  accessToken: string;
  expiresIn: number;
  tokenType: string;
  user: AuthUserDto;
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

export interface AuthSession {
  accessToken: string;
  expiresIn: number;
  tokenType: string;
  user: AuthUserDto;
  scholar: Scholar;
  tokenExpiry: number;
  roles: AuthRole[];
}

interface AuthStoreState {
  accessToken: string | null;
  currentUser: Scholar | null;
  authUser: AuthUserDto | null;
  roles: AuthRole[];
  isAuthenticated: boolean;
  isLoading: boolean;
  tokenExpiry: number | null;
  login: (email: string, password: string, fallbackScholar?: Scholar) => Promise<Scholar>;
  logout: () => Promise<void>;
  refresh: () => Promise<AuthSession | null>;
  loadCurrentUser: () => Promise<Scholar | null>;
  clearAuth: () => void;
  hasRole: (role: AuthRole) => boolean;
  isTokenExpired: () => boolean;
}

const authHttpClient = axios.create({
  baseURL: apiConfig.baseUrl,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

let refreshPromise: Promise<AuthSession | null> | null = null;

function normalizeRole(role?: string | null): AuthRole | null {
  const normalized = role?.trim().replace(/^ROLE_/, "").toUpperCase();
  if (normalized === "ADMIN" || normalized === "MEMBER" || normalized === "MODERATOR") {
    return normalized;
  }
  return null;
}

function buildRoles(authUser: AuthUserDto | null, scholar: Scholar | null): AuthRole[] {
  if (!authUser) {
    return ["GUEST"];
  }

  const roles = new Set<AuthRole>();
  const backendRole = normalizeRole(authUser.role);
  if (backendRole) {
    roles.add(backendRole);
  }
  if (scholar?.verified) {
    roles.add("VERIFIED_SCHOLAR");
  }

  return Array.from(roles);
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

function unwrapApiResponse<T>(payload: ApiResponse<T>) {
  if (!payload.success) {
    throw new Error(payload.message || payload.errors?.[0]?.detail || payload.errors?.[0]?.message || "Yêu cầu không thành công.");
  }

  return payload.data;
}

async function fetchMyProfile(accessToken: string) {
  try {
    const response = await authHttpClient.get<ApiResponse<ScholarProfileDto>>("/api/v1/scholars/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return unwrapApiResponse(response.data);
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

async function buildSession(authResponse: AuthResponseDto, fallbackScholar?: Scholar): Promise<AuthSession> {
  const profile = await fetchMyProfile(authResponse.accessToken);
  const scholar = mapScholar(authResponse.user, profile, fallbackScholar);
  const tokenExpiry = Date.now() + authResponse.expiresIn * 1000;

  return {
    accessToken: authResponse.accessToken,
    expiresIn: authResponse.expiresIn,
    tokenType: authResponse.tokenType,
    user: authResponse.user,
    scholar,
    tokenExpiry,
    roles: buildRoles(authResponse.user, scholar),
  };
}

function applySession(session: AuthSession | null) {
  if (!session) {
    useAuthStore.setState({
      accessToken: null,
      currentUser: null,
      authUser: null,
      roles: ["GUEST"],
      isAuthenticated: false,
      tokenExpiry: null,
    });
    return;
  }

  useAuthStore.setState({
    accessToken: session.accessToken,
    currentUser: session.scholar,
    authUser: session.user,
    roles: session.roles,
    isAuthenticated: true,
    tokenExpiry: session.tokenExpiry,
  });
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  accessToken: null,
  currentUser: null,
  authUser: null,
  roles: ["GUEST"],
  isAuthenticated: false,
  isLoading: true,
  tokenExpiry: null,

  login: async (email, password, fallbackScholar) => {
    set({ isLoading: true });
    try {
      const response = await authHttpClient.post<ApiResponse<AuthResponseDto>>("/api/v1/auth/login", { email, password });
      const session = await buildSession(unwrapApiResponse(response.data), fallbackScholar);
      applySession(session);
      await queryClient.invalidateQueries();
      return session.scholar;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    const token = get().accessToken;
    try {
      await authHttpClient.post<ApiResponse<void>>(
        "/api/v1/auth/logout",
        undefined,
        token
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          : undefined,
      );
    } catch {
      // Best-effort logout: local state and query cache are still cleared.
    } finally {
      get().clearAuth();
      queryClient.clear();
      set({ isLoading: false });
    }
  },

  refresh: async () => {
    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      set({ isLoading: true });
      try {
        const response = await authHttpClient.post<ApiResponse<AuthResponseDto>>("/api/v1/auth/refresh");
        const session = await buildSession(unwrapApiResponse(response.data));
        applySession(session);
        return session;
      } catch (error) {
        get().clearAuth();
        throw error;
      } finally {
        set({ isLoading: false });
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  },

  loadCurrentUser: async () => {
    const token = get().accessToken;
    const authUser = get().authUser;
    if (!token || !authUser) {
      return null;
    }

    const profile = await fetchMyProfile(token);
    const scholar = mapScholar(authUser, profile, get().currentUser ?? undefined);
    set({
      currentUser: scholar,
      roles: buildRoles(authUser, scholar),
    });
    return scholar;
  },

  clearAuth: () => {
    set({
      accessToken: null,
      currentUser: null,
      authUser: null,
      roles: ["GUEST"],
      isAuthenticated: false,
      tokenExpiry: null,
      isLoading: false,
    });
  },

  hasRole: (role) => get().roles.includes(role),

  isTokenExpired: () => {
    const tokenExpiry = get().tokenExpiry;
    return !tokenExpiry || Date.now() >= tokenExpiry - TOKEN_EXPIRY_SKEW_MS;
  },
}));

export async function ensureValidAccessToken() {
  const state = useAuthStore.getState();
  if (state.accessToken && !state.isTokenExpired()) {
    return state.accessToken;
  }

  const session = await state.refresh();
  return session?.accessToken ?? null;
}

export function getAuthSession(): AuthSession | null {
  const state = useAuthStore.getState();
  if (!state.accessToken || !state.authUser || !state.currentUser || !state.tokenExpiry) {
    return null;
  }

  return {
    accessToken: state.accessToken,
    expiresIn: Math.max(0, Math.floor((state.tokenExpiry - Date.now()) / 1000)),
    tokenType: "Bearer",
    user: state.authUser,
    scholar: state.currentUser,
    tokenExpiry: state.tokenExpiry,
    roles: state.roles,
  };
}

export function setAuthSession(session: AuthSession | null) {
  applySession(session);
}

export function updateAuthScholar(scholar: Scholar) {
  const authUser = useAuthStore.getState().authUser;
  useAuthStore.setState({
    currentUser: scholar,
    roles: buildRoles(authUser, scholar),
  });
}

export function subscribeAuthSession(listener: (session: AuthSession | null) => void) {
  return useAuthStore.subscribe(() => {
    listener(getAuthSession());
  });
}
