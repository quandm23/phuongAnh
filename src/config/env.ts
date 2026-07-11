function trimTrailingSlash(value: string) {
  return value.replace(/\/$/, "");
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction: process.env.NODE_ENV === "production",
  apiBaseUrl: trimTrailingSlash(
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
  ),
  siteUrl: trimTrailingSlash(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "tinhhoa@fpt.edu.vn",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "024 7300 1866",
} as const;
