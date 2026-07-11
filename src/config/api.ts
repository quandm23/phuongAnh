import { env } from "@/config/env";

export const apiConfig = {
  baseUrl: env.apiBaseUrl,
} as const;

export function buildApiUrl(path: string) {
  return `${apiConfig.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
