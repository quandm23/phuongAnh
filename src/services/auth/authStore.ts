import type { Scholar } from "@/types/app";

export interface AuthUserDto {
  id: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: AuthUserDto;
  scholar: Scholar;
}

let activeSession: AuthSession | null = null;

const subscribers = new Set<(session: AuthSession | null) => void>();

export function getAuthSession() {
  return activeSession;
}

export function setAuthSession(session: AuthSession | null) {
  activeSession = session;
  subscribers.forEach((subscriber) => subscriber(activeSession));
}

export function updateAuthScholar(scholar: Scholar) {
  if (!activeSession) {
    return;
  }

  setAuthSession({
    ...activeSession,
    scholar,
  });
}

export function subscribeAuthSession(subscriber: (session: AuthSession | null) => void) {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}
